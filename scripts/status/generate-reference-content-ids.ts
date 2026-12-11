import { readFile, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'

// DoD-2 compares the registries with the reference ID inventory that mc-compose
// keeps in docs/execution/reference-content-ids.md. This script turns that
// document into scripts/status/reference-content-ids.json so the comparison
// runs in this repository without reading another one, and records the
// mc-compose commit the document was read at. Run it with
// `pnpm generate:reference-content-ids --markdown <path> --commit <sha>`.

export type ReferenceRow = { readonly id: string; readonly key: string }
export type ReferenceRecipeRow = ReferenceRow & { readonly output: string }

export type ReferenceContentIds = {
  readonly source: { readonly repository: string; readonly path: string; readonly commit: string }
  readonly blocks: ReadonlyArray<ReferenceRow>
  readonly items: ReadonlyArray<ReferenceRow>
  readonly recipes: ReadonlyArray<ReferenceRecipeRow>
  readonly mobs: ReadonlyArray<ReferenceRow>
  readonly biomes: ReadonlyArray<ReferenceRow>
}

export const SOURCE_REPOSITORY = 'nerima-games/mc-compose'
export const SOURCE_PATH = 'docs/execution/reference-content-ids.md'

// The document keys biomes by the mc-worldgen enum, which this repository does
// not register. mc-kernel registers the vanilla ID, so the enum value maps to
// its lowercase form except where vanilla renamed the biome.
const KERNEL_BIOME_KEY_OVERRIDES: Readonly<Record<string, string>> = {
  MOUNTAINS: 'windswept_hills',
  SNOW: 'snowy_plains',
}

const COMMIT_PATTERN = /^[0-9a-f]{40}$/

const sectionRows = (markdown: string, heading: string): ReadonlyArray<ReadonlyArray<string>> => {
  const lines = markdown.split('\n')
  const start = lines.indexOf(`## ${heading}`)
  if (start === -1) throw new Error(`section "${heading}" not found`)
  const rows: Array<ReadonlyArray<string>> = []
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('## ')) break
    if (!line.startsWith('|')) continue
    const cells = line
      .slice(1, line.lastIndexOf('|'))
      .split('|')
      .map((cell) => cell.trim().replaceAll('`', ''))
    // Every table starts with a `Reference …` header and a `---` separator.
    if (cells[0]?.startsWith('Reference') === true || cells.every((cell) => /^-+$/.test(cell))) continue
    rows.push(cells)
  }
  return rows
}

// Block, item, mob and biome tables place two entries side by side: every
// group of `width` cells is one entry, and an empty group pads an odd count.
const pairedRows = (markdown: string, heading: string, width: number): ReadonlyArray<ReadonlyArray<string>> =>
  sectionRows(markdown, heading).flatMap((cells) => {
    const entries: Array<ReadonlyArray<string>> = []
    for (let index = 0; index + width <= cells.length; index += width) {
      const entry = cells.slice(index, index + width)
      if (entry[0] !== '') entries.push(entry)
    }
    return entries
  })

const toRows = (entries: ReadonlyArray<ReadonlyArray<string>>): ReadonlyArray<ReferenceRow> =>
  entries.map(([id, key]) => {
    if (id === undefined || key === undefined) throw new Error('incomplete row')
    return { id, key }
  })

export const parseReferenceContentIds = (markdown: string, commit: string): ReferenceContentIds => {
  if (!COMMIT_PATTERN.test(commit)) throw new Error(`commit must be a 40-digit hexadecimal SHA, got "${commit}"`)
  const recipes = sectionRows(markdown, 'Recipe IDs').map(([id, output, key]) => {
    if (id === undefined || output === undefined || key === undefined) throw new Error('incomplete recipe row')
    return { id, output, key }
  })
  return {
    source: { repository: SOURCE_REPOSITORY, path: SOURCE_PATH, commit },
    blocks: toRows(pairedRows(markdown, 'Block IDs', 3)),
    items: toRows(pairedRows(markdown, 'Item IDs', 3)),
    recipes,
    mobs: toRows(pairedRows(markdown, 'Mob IDs', 2)),
    biomes: toRows(pairedRows(markdown, 'Biome IDs', 3)).map(({ id }) => ({
      id,
      key: KERNEL_BIOME_KEY_OVERRIDES[id] ?? id.toLowerCase(),
    })),
  }
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: {
      markdown: { type: 'string' },
      commit: { type: 'string' },
      out: { type: 'string', default: 'scripts/status/reference-content-ids.json' },
    },
  })
  const { markdown, commit, out } = values
  if (markdown === undefined || commit === undefined || out === undefined) {
    process.stderr.write('usage: --markdown <path> --commit <40-digit sha> [--out <path>]\n')
    process.exitCode = 2
  } else {
    await readFile(markdown, 'utf8')
      .then((text) => parseReferenceContentIds(text, commit))
      .then(async (parsed) => {
        await writeFile(out, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8')
        process.stdout.write(
          `wrote ${String(parsed.blocks.length)} blocks, ${String(parsed.items.length)} items, ${String(parsed.recipes.length)} recipes, ${String(parsed.mobs.length)} mobs, ${String(parsed.biomes.length)} biomes to ${out}\n`,
        )
      })
      .catch((cause: unknown) => {
        process.stderr.write(`${cause instanceof Error ? cause.message : String(cause)}\n`)
        process.exitCode = 1
      })
  }
}
