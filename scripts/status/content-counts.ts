import { readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import * as Schema from 'effect/Schema'

// DoD-2 (mc-compose docs/execution/completion-criteria.md) asks for reference
// content counts and for every reference ID to resolve to a registered key.
// This script measures the six kinds mc-kernel registers and writes them as
// `status/v1` checks; `content/texture-tiles` belongs to mc-render. The
// reference IDs come from scripts/status/reference-content-ids.json.
//
// A count alone never passes: a reference ID without a registered key fails the
// check however large the registry is, because extra IDs cannot stand in for a
// missing one. `content/enchantments` is not measured here. The kernel lists
// enchantment IDs and their applicable items but holds no effect data, and the
// effects are mx-gameplay's.

type ReferenceRow = { readonly id: string; readonly key: string }
export type ReferenceContentIds = {
  readonly source: { readonly repository: string; readonly path: string; readonly commit: string }
  readonly blocks: ReadonlyArray<ReferenceRow>
  readonly items: ReadonlyArray<ReferenceRow>
  readonly recipes: ReadonlyArray<ReferenceRow & { readonly output: string }>
  readonly mobs: ReadonlyArray<ReferenceRow>
  readonly biomes: ReadonlyArray<ReferenceRow>
}

const rowSchema = Schema.Struct({ id: Schema.String, key: Schema.String })
const ReferenceContentIdsSchema: Schema.Codec<ReferenceContentIds> = Schema.Struct({
  source: Schema.Struct({ repository: Schema.String, path: Schema.String, commit: Schema.String }),
  blocks: Schema.Array(rowSchema),
  items: Schema.Array(rowSchema),
  recipes: Schema.Array(Schema.Struct({ id: Schema.String, key: Schema.String, output: Schema.String })),
  mobs: Schema.Array(rowSchema),
  biomes: Schema.Array(rowSchema),
})

export const parseReferenceContentIds = (text: string): ReferenceContentIds =>
  Schema.decodeUnknownSync(ReferenceContentIdsSchema)(JSON.parse(text))

type RecipeLike = { readonly id: string; readonly output: string | { readonly item: string } }

/** The parts of the kernel's public barrel that DoD-2 reads. */
export type KernelRegistries = {
  readonly BLOCK_REGISTRY: ReadonlyArray<{ readonly definition: { readonly type: string } }>
  readonly ITEM_TYPES: ReadonlyArray<string>
  readonly VANILLA_CRAFTING_RECIPES: ReadonlyArray<RecipeLike>
  readonly VANILLA_SMELTING_RECIPES: ReadonlyArray<RecipeLike>
  readonly VANILLA_BREWING_RECIPES: ReadonlyArray<RecipeLike>
  readonly ENTITY_TYPES: ReadonlyArray<string>
  readonly BIOME_TYPES: ReadonlyArray<string>
}

export const CONTENT_CHECK_IDS = [
  'content/blocks',
  'content/items',
  'content/recipes',
  'content/mobs',
  'content/biomes',
] as const
export type ContentCheckId = (typeof CONTENT_CHECK_IDS)[number]

type Kind = {
  readonly id: ContentCheckId
  readonly title: string
  readonly unit: string
  readonly threshold: number
}

// completion-criteria.md, DoD-2.
const KINDS: Readonly<Record<ContentCheckId, Kind>> = {
  'content/blocks': { id: 'content/blocks', title: 'ブロックの登録数と参照 ID', unit: 'blocks', threshold: 120 },
  'content/items': { id: 'content/items', title: 'アイテムの登録数と参照 ID', unit: 'items', threshold: 124 },
  'content/recipes': { id: 'content/recipes', title: 'レシピの登録数と参照 ID（出力のみの照合）', unit: 'recipes', threshold: 112 },
  'content/mobs': { id: 'content/mobs', title: 'mob の登録数と参照 ID', unit: 'mobs', threshold: 20 },
  'content/biomes': { id: 'content/biomes', title: 'バイオームの登録数と参照 ID', unit: 'biomes', threshold: 13 },
}

export type ContentMeasurement = {
  readonly id: ContentCheckId
  readonly count: number
  readonly threshold: number
  /** Reference entries that did not resolve, each with the reason. */
  readonly missing: ReadonlyArray<string>
}

const outputItemOf = (recipe: RecipeLike): string =>
  typeof recipe.output === 'string' ? recipe.output : recipe.output.item

const unresolved = (rows: ReadonlyArray<{ readonly id: string; readonly key: string }>, registered: ReadonlySet<string>) =>
  rows.filter(({ key }) => !registered.has(key)).map(({ id, key }) => `${id} (${key})`)

export const measureContent = (
  kernel: KernelRegistries,
  reference: ReferenceContentIds,
): ReadonlyArray<ContentMeasurement> => {
  const blocks = new Set(kernel.BLOCK_REGISTRY.map(({ definition }) => definition.type))
  const items = new Set(kernel.ITEM_TYPES)
  const entityTypes = new Set(kernel.ENTITY_TYPES)
  const biomes = new Set(kernel.BIOME_TYPES)
  const recipeOutputs = new Map(
    [...kernel.VANILLA_CRAFTING_RECIPES, ...kernel.VANILLA_SMELTING_RECIPES, ...kernel.VANILLA_BREWING_RECIPES].map(
      (recipe) => [recipe.id, outputItemOf(recipe)] as const,
    ),
  )

  // A recipe's reference output is an item ID, or a block ID for a block item.
  const keyOfReferenceItem = new Map([...reference.blocks, ...reference.items].map(({ id, key }) => [id, key] as const))
  const recipeProblems = reference.recipes.flatMap(({ id, key, output }) => {
    const registeredOutput = recipeOutputs.get(key)
    if (registeredOutput === undefined) return [`${id} (${key}: 未登録)`]
    const expected = keyOfReferenceItem.get(output)
    if (expected === undefined) return [`${id} (出力 ${output} が参照 ID に無い)`]
    return registeredOutput === expected ? [] : [`${id} (${key}: 出力 ${registeredOutput}、期待 ${expected})`]
  })

  // The kernel registers entity types without a mob category, so a count of
  // them would include projectiles and vehicles. The mob count is the number of
  // reference mobs that resolve; the ID comparison decides the verdict.
  const mobsMissing = unresolved(reference.mobs, entityTypes)

  return [
    { id: 'content/blocks', count: blocks.size, threshold: KINDS['content/blocks'].threshold, missing: unresolved(reference.blocks, blocks) },
    { id: 'content/items', count: items.size, threshold: KINDS['content/items'].threshold, missing: unresolved(reference.items, items) },
    { id: 'content/recipes', count: recipeOutputs.size, threshold: KINDS['content/recipes'].threshold, missing: recipeProblems },
    { id: 'content/mobs', count: reference.mobs.length - mobsMissing.length, threshold: KINDS['content/mobs'].threshold, missing: mobsMissing },
    { id: 'content/biomes', count: biomes.size, threshold: KINDS['content/biomes'].threshold, missing: unresolved(reference.biomes, biomes) },
  ]
}

// `reason` is capped at 4096 characters by the status/v1 schema.
const MAX_REASON_LENGTH = 3_800

const listMissing = (missing: ReadonlyArray<string>): string => {
  const shown: Array<string> = []
  let length = 0
  for (const entry of missing) {
    if (length + entry.length > MAX_REASON_LENGTH) break
    shown.push(entry)
    length += entry.length + 2
  }
  const rest = missing.length - shown.length
  return `${shown.join(', ')}${rest > 0 ? ` ほか ${String(rest)} 件` : ''}`
}

const RECIPE_INPUT_NOTE =
  '出力のみの照合: 参照データにレシピの入力が無いため、入力は照合していない。DoD-2 の pass 条件にはレシピの入力照合が残っている。'

export type StatusCheck = {
  readonly id: ContentCheckId
  readonly title: string
  readonly group: 'content'
  readonly owner: 'mc-kernel'
  readonly verdict: 'pass' | 'fail'
  readonly value: number
  readonly threshold: string
  readonly unit: string
  readonly reason?: string
  readonly evidence: ReadonlyArray<never>
  readonly testRef: { readonly file: string }
  readonly measuredAt: string
}

export const toStatusChecks = (
  measurements: ReadonlyArray<ContentMeasurement>,
  reference: ReferenceContentIds,
  measuredAt: string,
): ReadonlyArray<StatusCheck> =>
  measurements.map(({ id, count, threshold, missing }) => {
    const kind = KINDS[id]
    const passes = count >= threshold && missing.length === 0
    const notes = [
      ...(count < threshold ? [`登録数 ${String(count)} がしきい値 ${String(threshold)} に届かない。`] : []),
      ...(missing.length > 0 ? [`参照 ID の不足 ${String(missing.length)} 件: ${listMissing(missing)}。`] : []),
      ...(id === 'content/recipes' ? [RECIPE_INPUT_NOTE] : []),
      `参照 ID は ${reference.source.repository} の ${reference.source.path}（${reference.source.commit}）による。`,
    ]
    return {
      id,
      title: kind.title,
      group: 'content',
      owner: 'mc-kernel',
      verdict: passes ? 'pass' : 'fail',
      value: count,
      threshold: `≥${String(threshold)}`,
      unit: kind.unit,
      reason: notes.join(' '),
      evidence: [],
      testRef: { file: 'test/content-counts.test.ts' },
      measuredAt,
    }
  })

if (import.meta.main) {
  const { values } = parseArgs({ options: { out: { type: 'string', default: 'content-checks.json' } } })
  const out = values.out ?? 'content-checks.json'
  // The built package is the registry consumers see, and node cannot resolve the
  // `.js` specifiers inside src/, so the CLI reads dist/ (run `pnpm build` first).
  const kernel = await import('../../dist/index.js')
  const reference = parseReferenceContentIds(
    readFileSync(new URL('./reference-content-ids.json', import.meta.url), 'utf8'),
  )
  const checks = toStatusChecks(measureContent(kernel, reference), reference, new Date().toISOString())
  writeFileSync(out, `${JSON.stringify(checks)}\n`, 'utf8')
  for (const { id, verdict, value, threshold, reason } of checks) {
    process.stdout.write(`${id}: ${verdict} (${String(value)} ${threshold}) ${reason ?? ''}\n`)
  }
}
