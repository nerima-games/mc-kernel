import { createHash } from 'node:crypto'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PINS, type Fetcher } from '../scripts/fetch-vanilla-golden.js'
import {
  buildFixture,
  EXPECTED_UPSTREAM_SHA256,
  expandTag,
  EXTENSION_SOURCES,
  generateBlockHardness,
  HARDNESS_PIN,
  NO_VANILLA_BLOCK,
  parseHardness,
  parseToolCategories,
  renderFixture,
  sourceOf,
  TAGS_PIN,
  UPSTREAM_URLS,
  type UpstreamName,
} from '../scripts/generate-block-hardness.js'

const sha256 = (text: string): string => createHash('sha256').update(text, 'utf8').digest('hex')

const hardnessText = JSON.stringify([
  { id: 0, name: 'stone', hardness: 1.5, resistance: 6 },
  { id: 1, name: 'oak_log', hardness: 2, resistance: 2 },
  { id: 2, name: 'oak_door', hardness: 3, resistance: 3 },
  { id: 3, name: 'bedrock', hardness: -1, resistance: 3600000 },
  { id: 4, name: 'dirt', hardness: 0.5, resistance: 0.5 },
])

const tagText = JSON.stringify({
  'mineable/pickaxe': { values: ['minecraft:stone', '#minecraft:doors_stub'] },
  'mineable/axe': { values: ['#minecraft:logs', 'minecraft:oak_door'] },
  'mineable/shovel': { values: ['minecraft:dirt'] },
  'mineable/hoe': { values: [] },
  logs: { values: ['minecraft:oak_log', '#minecraft:more_logs'] },
  more_logs: { values: ['minecraft:oak_log'] },
  doors_stub: { values: [] },
})

const upstreamBodies: Readonly<Record<UpstreamName, string>> = { hardness: hardnessText, tags: tagText }
const expectedHashes = (): Record<UpstreamName, string> => ({
  hardness: sha256(hardnessText),
  tags: sha256(tagText),
})

const fakeFetcher = (options: { readonly failing?: UpstreamName, readonly body?: Partial<Record<UpstreamName, string>> } = {}): {
  readonly fetcher: Fetcher
  readonly urls: Array<string>
} => {
  const urls: Array<string> = []
  const fetcher: Fetcher = async (url) => {
    urls.push(url)
    const name: UpstreamName | undefined = url === UPSTREAM_URLS.hardness ? 'hardness' : url === UPSTREAM_URLS.tags ? 'tags' : undefined
    if (name === undefined || name === options.failing) return { ok: false, status: 404, text: async () => '' }
    return { ok: true, status: 200, text: async () => options.body?.[name] ?? upstreamBodies[name] }
  }
  return { fetcher, urls }
}

const kernelTypes = ['stone', 'oak_log', 'door', 'door_open', 'bedrock', 'dirt', NO_VANILLA_BLOCK]

let out = ''

beforeEach(() => {
  out = mkdtempSync(join(tmpdir(), 'mc-kernel-hardness-'))
})

afterEach(() => {
  rmSync(out, { recursive: true, force: true })
})

describe('pins', () => {
  it('keeps the tag pin equal to the golden summary pin and pins both upstream URLs to commits', () => {
    expect(TAGS_PIN).toBe(PINS.summary)
    expect(UPSTREAM_URLS.hardness).toBe(
      `https://raw.githubusercontent.com/PrismarineJS/minecraft-data/${HARDNESS_PIN}/data/pc/26.1/blocks.json`,
    )
    expect(UPSTREAM_URLS.tags).toBe(
      `https://raw.githubusercontent.com/misode/mcmeta/${PINS.summary}/data/tag/block/data.json`,
    )
    expect(Object.values(EXPECTED_UPSTREAM_SHA256).every((hash) => /^[0-9a-f]{64}$/.test(hash))).toBe(true)
  })
})

describe('parseHardness', () => {
  it('maps every vanilla block name to its destroy time and resistance, keeping -1 and fractions', () => {
    const hardness = parseHardness(hardnessText)
    expect(hardness.size).toBe(5)
    expect(hardness.get('stone')).toEqual({ hardness: 1.5, resistance: 6 })
    expect(hardness.get('bedrock')).toEqual({ hardness: -1, resistance: 3600000 })
  })

  it('rejects a duplicate block, a malformed row, and non-JSON', () => {
    expect(() => parseHardness(JSON.stringify([{ name: 'a', hardness: 1, resistance: 1 }, { name: 'a', hardness: 2, resistance: 2 }]))).toThrow(
      'blocks.json: duplicate block a',
    )
    expect(() => parseHardness(JSON.stringify([{ name: 'a' }]))).toThrow('blocks.json failed schema validation')
    expect(() => parseHardness(JSON.stringify([{ name: 'a', hardness: 1 }]))).toThrow('blocks.json failed schema validation')
    expect(() => parseHardness('not json')).toThrow('blocks.json: response is not JSON')
  })
})

describe('expandTag', () => {
  const tags = JSON.parse(tagText)

  it('expands nested #minecraft: references and strips the namespace', () => {
    expect([...expandTag(tags, 'logs')]).toEqual(['oak_log'])
    expect([...expandTag(tags, 'mineable/axe')].sort()).toEqual(['oak_door', 'oak_log'])
  })

  it('rejects a cycle, a missing tag, and a foreign namespace', () => {
    expect(() => expandTag({ a: { values: ['#minecraft:b'] }, b: { values: ['#minecraft:a'] } }, 'a')).toThrow(
      'tag cycle: a -> b -> a',
    )
    expect(() => expandTag({ a: { values: ['#minecraft:gone'] } }, 'a')).toThrow('tag gone is missing from the tag table')
    expect(() => expandTag({ a: { values: ['other:stone'] } }, 'a')).toThrow('unexpected namespace in other:stone')
  })
})

describe('parseToolCategories', () => {
  it('assigns each block the one mineable tool whose tag contains it', () => {
    const categories = parseToolCategories(tagText)
    expect(categories.size).toBe(4)
    expect(categories.get('stone')).toBe('pickaxe')
    expect(categories.get('oak_log')).toBe('axe')
    expect(categories.get('oak_door')).toBe('axe')
    expect(categories.get('dirt')).toBe('shovel')
    expect(categories.has('bedrock')).toBe(false)
  })

  it('rejects a block that two tool tags both claim', () => {
    const both = JSON.stringify({
      'mineable/pickaxe': { values: ['minecraft:x'] },
      'mineable/axe': { values: ['minecraft:x'] },
      'mineable/shovel': { values: [] },
      'mineable/hoe': { values: [] },
    })
    expect(() => parseToolCategories(both)).toThrow('block x is mineable with both pickaxe and axe')
  })
})

describe('sourceOf', () => {
  it('maps the kernel-only extension types explicitly, the exception to null, and everything else to itself', () => {
    expect(Object.keys(EXTENSION_SOURCES).sort()).toEqual([
      'bed',
      'door',
      'door_open',
      'end_portal_frame_filled',
      'nether_brick',
      'nether_wart_crop',
      'potato_crop',
      'pressure_plate',
      'redstone_lamp_lit',
      'sapling',
      'wheat_crop',
    ])
    expect(sourceOf('door_open')).toBe('oak_door')
    expect(sourceOf('nether_brick')).toBe('nether_bricks')
    expect(sourceOf(NO_VANILLA_BLOCK)).toBeNull()
    expect(sourceOf('stone')).toBe('stone')
  })
})

describe('buildFixture', () => {
  const input = {
    kernelTypes,
    hardness: parseHardness(hardnessText),
    toolCategories: parseToolCategories(tagText),
  }

  it('builds one row per kernel type with hardness, source, and tool category', () => {
    const fixture = buildFixture(input)
    expect(Object.keys(fixture)).toHaveLength(kernelTypes.length)
    expect(fixture['stone']).toEqual({ source: 'stone', hardness: 1.5, resistance: 6, toolCategory: 'pickaxe' })
    expect(fixture['door_open']).toEqual({ source: 'oak_door', hardness: 3, resistance: 3, toolCategory: 'axe' })
    expect(fixture['bedrock']).toEqual({ source: 'bedrock', hardness: -1, resistance: 3600000, toolCategory: 'none' })
    expect(fixture[NO_VANILLA_BLOCK]).toEqual({ source: null })
  })

  it('fails loudly for a kernel type whose source row is missing, without guessing a value', () => {
    expect(() => buildFixture({ ...input, kernelTypes: [...kernelTypes, 'new_block', 'bed'] })).toThrow(
      'no hardness row upstream for: bed -> red_bed, new_block -> new_block',
    )
  })

  it('rejects an empty kernel type list so a broken roster load cannot produce an empty fixture', () => {
    expect(() => buildFixture({ ...input, kernelTypes: [] })).toThrow('kernel type list is empty')
  })
})

describe('renderFixture', () => {
  it('writes sorted keys, one compact line per block, and no hardness for the exception', () => {
    const text = renderFixture(buildFixture({
      kernelTypes,
      hardness: parseHardness(hardnessText),
      toolCategories: parseToolCategories(tagText),
    }))
    expect(text.split('\n')).toEqual([
      '{',
      '  "bedrock": {"hardness":-1,"resistance":3600000,"source":"bedrock","toolCategory":"none"},',
      '  "dirt": {"hardness":0.5,"resistance":0.5,"source":"dirt","toolCategory":"shovel"},',
      '  "door": {"hardness":3,"resistance":3,"source":"oak_door","toolCategory":"axe"},',
      '  "door_open": {"hardness":3,"resistance":3,"source":"oak_door","toolCategory":"axe"},',
      '  "end_crystal": {"source":null},',
      '  "oak_log": {"hardness":2,"resistance":2,"source":"oak_log","toolCategory":"axe"},',
      '  "stone": {"hardness":1.5,"resistance":6,"source":"stone","toolCategory":"pickaxe"}',
      '}',
      '',
    ])
  })
})

describe('generateBlockHardness', () => {
  it('fetches both pinned files, verifies SHA-256, and writes the rendered fixture', async () => {
    const upstream = fakeFetcher()
    const destination = join(out, 'nested', 'fixture.json')

    const fixture = await generateBlockHardness({ out: destination, kernelTypes, fetcher: upstream.fetcher, expected: expectedHashes() })

    expect([...upstream.urls].sort()).toEqual([UPSTREAM_URLS.hardness, UPSTREAM_URLS.tags].sort())
    expect(Object.keys(fixture)).toHaveLength(kernelTypes.length)
    expect(readFileSync(destination, 'utf8')).toBe(renderFixture(fixture))
    expect(readdirSync(join(out, 'nested'))).toEqual(['fixture.json'])
  })

  it('rejects a SHA-256 mismatch with name, expected, and actual and writes nothing', async () => {
    const wrong = 'f'.repeat(64)
    const destination = join(out, 'fixture.json')

    await expect(generateBlockHardness({
      out: destination,
      kernelTypes,
      fetcher: fakeFetcher().fetcher,
      expected: { ...expectedHashes(), tags: wrong },
    })).rejects.toThrow(`tags: SHA-256 mismatch (expected ${wrong}, actual ${sha256(tagText)})`)

    expect(readdirSync(out)).toEqual([])
  })

  it('rejects upstream bytes that differ from the pinned hash even when they parse', async () => {
    const tampered = hardnessText.replace('1.5', '125')

    await expect(generateBlockHardness({
      out: join(out, 'fixture.json'),
      kernelTypes,
      fetcher: fakeFetcher({ body: { hardness: tampered } }).fetcher,
      expected: expectedHashes(),
    })).rejects.toThrow(`hardness: SHA-256 mismatch (expected ${sha256(hardnessText)}, actual ${sha256(tampered)})`)

    expect(readdirSync(out)).toEqual([])
  })

  it('rejects an HTTP failure with the URL and status', async () => {
    await expect(generateBlockHardness({
      out: join(out, 'fixture.json'),
      kernelTypes,
      fetcher: fakeFetcher({ failing: 'hardness' }).fetcher,
      expected: expectedHashes(),
    })).rejects.toThrow(`${UPSTREAM_URLS.hardness}: HTTP 404`)

    expect(readdirSync(out)).toEqual([])
  })

  it('fails and writes nothing when a kernel type has no source row', async () => {
    await expect(generateBlockHardness({
      out: join(out, 'fixture.json'),
      kernelTypes: [...kernelTypes, 'unmapped_block'],
      fetcher: fakeFetcher().fetcher,
      expected: expectedHashes(),
    })).rejects.toThrow('no hardness row upstream for: unmapped_block -> unmapped_block')

    expect(readdirSync(out)).toEqual([])
  })

  it('defaults to the pinned hashes, which the fake bytes cannot satisfy', async () => {
    await expect(generateBlockHardness({
      out: join(out, 'fixture.json'),
      kernelTypes,
      fetcher: fakeFetcher().fetcher,
    })).rejects.toThrow(`hardness: SHA-256 mismatch (expected ${EXPECTED_UPSTREAM_SHA256.hardness}`)
  })
})
