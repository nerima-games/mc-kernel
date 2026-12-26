import { createHash, randomUUID } from 'node:crypto'
import { mkdir, rename, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { parseArgs } from 'node:util'
import * as Result from 'effect/Result'
import * as Schema from 'effect/Schema'
import type { Fetcher } from './fetch-vanilla-golden.js'

// The `hardness` column of the block registry is the vanilla Java-edition
// destroy time, and `blastResistance` its explosion resistance, both drawn from a pinned upstream file instead of typed by hand.
// This script fetches the two pinned inputs, verifies their SHA-256, and writes
// the compact fixture that test/block-vanilla-hardness.test.ts compares the
// registry against. Run it with `pnpm generate:block-hardness`.
//
// Version gap, deliberately accepted: the kernel golden pin is Minecraft 26.3,
// but misode/mcmeta at that pin carries no hardness data and PrismarineJS/
// minecraft-data has no 26.3 directory yet. 26.1 is its newest, so hardness
// comes from 26.1 while the tool tags come from the 26.3 pin. Move the hardness
// pin when minecraft-data publishes 26.3.

export const HARDNESS_PIN = '58d24389309b26db59454cf8b7813ad688beeb55'

// The same misode/mcmeta commit as `PINS.summary` in fetch-vanilla-golden.ts.
// It is repeated instead of imported because node --experimental-strip-types
// cannot resolve that module's `.js` specifier; test/generate-block-hardness
// .test.ts asserts the two stay equal.
export const TAGS_PIN = 'd96c75fec200c4580dd75e033a76341521165461'

export type UpstreamName = 'hardness' | 'tags'

export const UPSTREAM_URLS: Readonly<Record<UpstreamName, string>> = {
  hardness: `https://raw.githubusercontent.com/PrismarineJS/minecraft-data/${HARDNESS_PIN}/data/pc/26.1/blocks.json`,
  tags: `https://raw.githubusercontent.com/misode/mcmeta/${TAGS_PIN}/data/tag/block/data.json`,
}

// SHA-256 of the raw response bytes. Both URLs are commit-pinned, so the bytes
// are immutable; a mismatch means the pin or the transport was tampered with.
export const EXPECTED_UPSTREAM_SHA256: Readonly<Record<UpstreamName, string>> = {
  hardness: '573e172619f3c1ca64e15d07799ab646e1fd9ad19d759d9ceca65ac4fc7440a9',
  tags: '0ad04c31d48a9dd1bc884c1482b4a0e6130d0962ff2e8a024b0f5b4c2b37943f',
}

export const TOOL_CATEGORIES = ['pickaxe', 'axe', 'shovel', 'hoe'] as const
export type ToolCategory = typeof TOOL_CATEGORIES[number]
export type FixtureToolCategory = ToolCategory | 'none'

// Kernel-only extension types: the kernel models them as separate block types,
// vanilla models them as states of one block (or as an entity). Each maps to
// the vanilla block whose destroy time and tool tag apply.
export const EXTENSION_SOURCES: Readonly<Record<string, string>> = {
  // Vanilla has one block per sapling species; the kernel has a single sapling.
  sapling: 'oak_sapling',
  // The kernel's single pressure plate behaves as the stone variant.
  pressure_plate: 'stone_pressure_plate',
  // Crop rows exist per growth stage in vanilla (an age property on one block).
  wheat_crop: 'wheat',
  potato_crop: 'potatoes',
  nether_wart_crop: 'nether_wart',
  // The lit lamp is the `lit=true` state of the vanilla lamp.
  redstone_lamp_lit: 'redstone_lamp',
  // The filled frame is the `eye=true` state of the vanilla frame.
  end_portal_frame_filled: 'end_portal_frame',
  // The kernel has no wood species; its door is the oak door in both states.
  door: 'oak_door',
  door_open: 'oak_door',
  // The kernel's single bed is the red bed.
  bed: 'red_bed',
  // Vanilla names the block in the plural.
  nether_brick: 'nether_bricks',
}

// The only kernel type with no vanilla block: an end crystal is an entity. It
// keeps its registry values and has no source row. Any other type missing
// upstream is an error, never a guess.
export const NO_VANILLA_BLOCK = 'end_crystal'

export type FixtureRow =
  | { readonly source: string, readonly hardness: number, readonly resistance: number, readonly toolCategory: FixtureToolCategory }
  | { readonly source: null }

export type Fixture = Readonly<Record<string, FixtureRow>>

const hardnessRows = Schema.Array(Schema.Struct({ name: Schema.String, hardness: Schema.Number, resistance: Schema.Number }))
const tagTable = Schema.Record(Schema.String, Schema.Struct({ values: Schema.Array(Schema.String) }))
const typeNames = Schema.Array(Schema.String)

const decode = <S extends Schema.ConstraintDecoder<unknown, never>>(schema: S, value: unknown, label: string): S['Type'] => {
  const result = Schema.decodeUnknownResult(schema)(value)
  if (Result.isFailure(result)) throw new Error(`${label} failed schema validation: ${String(result.failure)}`)
  return result.success
}

const parseJson = (text: string, label: string): unknown => {
  try {
    return JSON.parse(text)
  } catch (cause) {
    throw new Error(`${label}: response is not JSON`, { cause })
  }
}

const sha256 = (text: string): string => createHash('sha256').update(text, 'utf8').digest('hex')

export type VanillaStrength = { readonly hardness: number, readonly resistance: number }

/** Vanilla block name to its destroy time and explosion resistance. A duplicate name is an error. */
export const parseHardness = (text: string): ReadonlyMap<string, VanillaStrength> => {
  const rows = decode(hardnessRows, parseJson(text, 'blocks.json'), 'blocks.json')
  const byName = new Map<string, VanillaStrength>()
  for (const row of rows) {
    if (byName.has(row.name)) throw new Error(`blocks.json: duplicate block ${row.name}`)
    byName.set(row.name, { hardness: row.hardness, resistance: row.resistance })
  }
  return byName
}

const MINECRAFT = 'minecraft:'

const stripNamespace = (entry: string, label: string): string => {
  if (!entry.startsWith(MINECRAFT)) throw new Error(`${label}: unexpected namespace in ${entry}`)
  return entry.slice(MINECRAFT.length)
}

/** The block names a tag contains, expanding `#minecraft:` references recursively. */
export const expandTag = (
  tags: Readonly<Record<string, { readonly values: ReadonlyArray<string> }>>,
  tag: string,
  visiting: ReadonlyArray<string> = [],
): ReadonlySet<string> => {
  if (visiting.includes(tag)) throw new Error(`tag cycle: ${[...visiting, tag].join(' -> ')}`)
  const entry = tags[tag]
  if (entry === undefined) throw new Error(`tag ${tag} is missing from the tag table`)
  const names = new Set<string>()
  for (const value of entry.values) {
    if (value.startsWith('#')) {
      for (const name of expandTag(tags, stripNamespace(value.slice(1), `tag ${tag}`), [...visiting, tag])) names.add(name)
    } else {
      names.add(stripNamespace(value, `tag ${tag}`))
    }
  }
  return names
}

/** Block name to its mineable tool, over the four `mineable/*` tags. */
export const parseToolCategories = (text: string): ReadonlyMap<string, ToolCategory> => {
  const tags = decode(tagTable, parseJson(text, 'tag/block'), 'tag/block')
  const byBlock = new Map<string, ToolCategory>()
  for (const category of TOOL_CATEGORIES) {
    for (const name of expandTag(tags, `mineable/${category}`)) {
      const existing = byBlock.get(name)
      if (existing !== undefined) throw new Error(`block ${name} is mineable with both ${existing} and ${category}`)
      byBlock.set(name, category)
    }
  }
  return byBlock
}

/** The vanilla block a kernel type draws its values from, or null for the named exception. */
export const sourceOf = (type: string): string | null => {
  if (type === NO_VANILLA_BLOCK) return null
  return EXTENSION_SOURCES[type] ?? type
}

export type BuildInput = {
  readonly kernelTypes: ReadonlyArray<string>
  readonly hardness: ReadonlyMap<string, VanillaStrength>
  readonly toolCategories: ReadonlyMap<string, ToolCategory>
}

/** One row per kernel type; a type with no upstream source row fails the build. */
export const buildFixture = (input: BuildInput): Fixture => {
  if (input.kernelTypes.length === 0) throw new Error('kernel type list is empty')
  const rows: Array<readonly [string, FixtureRow]> = []
  const missing: Array<string> = []
  for (const type of [...input.kernelTypes].sort()) {
    const source = sourceOf(type)
    if (source === null) {
      rows.push([type, { source: null }])
      continue
    }
    const strength = input.hardness.get(source)
    if (strength === undefined) {
      missing.push(`${type} -> ${source}`)
      continue
    }
    rows.push([type, { source, ...strength, toolCategory: input.toolCategories.get(source) ?? 'none' }])
  }
  if (missing.length > 0) throw new Error(`no hardness row upstream for: ${missing.join(', ')}`)
  return Object.fromEntries(rows)
}

/** Sorted keys, one line per block, so a diff of the fixture reads block by block. */
export const renderFixture = (fixture: Fixture): string => {
  const lines = Object.keys(fixture).sort().map((type) => {
    const row = fixture[type]
    const body = row === undefined || row.source === null
      ? { source: null }
      : { hardness: row.hardness, resistance: row.resistance, source: row.source, toolCategory: row.toolCategory }
    return `  ${JSON.stringify(type)}: ${JSON.stringify(body)}`
  })
  return `{\n${lines.join(',\n')}\n}\n`
}

export type GenerateOptions = {
  readonly out: string
  readonly kernelTypes: ReadonlyArray<string>
  readonly fetcher?: Fetcher
  readonly expected?: Readonly<Record<UpstreamName, string>>
}

export const generateBlockHardness = async (options: GenerateOptions): Promise<Fixture> => {
  const fetcher: Fetcher = options.fetcher ?? fetch
  const expected = options.expected ?? EXPECTED_UPSTREAM_SHA256

  const download = async (name: UpstreamName): Promise<string> => {
    const url = UPSTREAM_URLS[name]
    const response = await fetcher(url, { headers: {} })
    if (!response.ok) throw new Error(`${url}: HTTP ${String(response.status)}`)
    const text = await response.text()
    const actual = sha256(text)
    if (actual !== expected[name]) {
      throw new Error(`${name}: SHA-256 mismatch (expected ${expected[name]}, actual ${actual})`)
    }
    return text
  }

  const [hardnessText, tagText] = await Promise.all([download('hardness'), download('tags')])
  const fixture = buildFixture({
    kernelTypes: options.kernelTypes,
    hardness: parseHardness(hardnessText),
    toolCategories: parseToolCategories(tagText),
  })

  // Write beside the destination and rename, so a failed write never leaves a
  // partial fixture under the final name.
  await mkdir(dirname(options.out), { recursive: true })
  const temporary = `${options.out}.${randomUUID()}.tmp`
  try {
    await writeFile(temporary, renderFixture(fixture), 'utf8')
    await rename(temporary, options.out)
  } finally {
    await rm(temporary, { force: true })
  }
  return fixture
}

// node --experimental-strip-types cannot resolve the `.js` specifiers inside
// src/, so the roster is loaded from its dependency-free data module by path.
const loadKernelTypes = async (): Promise<ReadonlyArray<string>> => {
  const loaded: unknown = await import(new URL('../src/domain/block/block-type-data.ts', import.meta.url).href)
  if (typeof loaded !== 'object' || loaded === null || !('BLOCK_TYPES' in loaded)) {
    throw new Error('block-type-data.ts does not export BLOCK_TYPES')
  }
  return decode(typeNames, loaded.BLOCK_TYPES, 'BLOCK_TYPES')
}

if (import.meta.main) {
  const { values } = parseArgs({ options: { out: { type: 'string' } } })
  const out = values.out ?? 'test/fixtures/vanilla-26-3-block-properties.json'
  await loadKernelTypes().then(
    (kernelTypes) => generateBlockHardness({ out, kernelTypes }),
  ).then(
    (fixture) => {
      process.stdout.write(`wrote ${String(Object.keys(fixture).length)} block rows to ${out}\n`)
    },
    (cause: unknown) => {
      process.stderr.write(`${cause instanceof Error ? cause.message : String(cause)}\n`)
      process.exitCode = 1
    },
  )
}
