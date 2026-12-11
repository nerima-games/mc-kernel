import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  BIOME_TYPES,
  BLOCK_REGISTRY,
  ENTITY_TYPES,
  ITEM_TYPES,
  VANILLA_BREWING_RECIPES,
  VANILLA_CRAFTING_RECIPES,
  VANILLA_SMELTING_RECIPES,
} from '../src/index.js'
import {
  CONTENT_CHECK_IDS,
  measureContent,
  parseReferenceContentIds,
  toStatusChecks,
  type KernelRegistries,
  type ReferenceContentIds,
} from '../scripts/status/content-counts.js'
import { parseReferenceContentIds as parseReferenceMarkdown } from '../scripts/status/generate-reference-content-ids.js'

const COMMIT = 'cae54a6f4d54f2f2ac30c44508d6259a02f12f28'

const kernelRegistries: KernelRegistries = {
  BLOCK_REGISTRY,
  ITEM_TYPES,
  VANILLA_CRAFTING_RECIPES,
  VANILLA_SMELTING_RECIPES,
  VANILLA_BREWING_RECIPES,
  ENTITY_TYPES,
  BIOME_TYPES,
}

const referenceFile = parseReferenceContentIds(
  readFileSync(new URL('../scripts/status/reference-content-ids.json', import.meta.url), 'utf8'),
)

const reference: ReferenceContentIds = {
  source: { repository: 'nerima-games/mc-compose', path: 'docs/execution/reference-content-ids.md', commit: COMMIT },
  blocks: [{ id: 'STONE', key: 'stone' }, { id: 'WOOD', key: 'oak_log' }],
  items: [{ id: 'STICKS', key: 'stick' }, { id: 'COAL', key: 'coal' }],
  recipes: [
    { id: 'planks-to-sticks', key: 'minecraft:stick', output: 'STICKS' },
    { id: 'wood-to-planks', key: 'minecraft:oak-planks', output: 'PLANKS' },
  ],
  mobs: [{ id: 'Zombie', key: 'zombie' }, { id: 'Creeper', key: 'creeper' }],
  biomes: [{ id: 'PLAINS', key: 'plains' }, { id: 'SNOW', key: 'snowy_plains' }],
}

const fixtureKernel: KernelRegistries = {
  BLOCK_REGISTRY: [{ definition: { type: 'stone' } }, { definition: { type: 'oak_log' } }, { definition: { type: 'oak_planks' } }],
  ITEM_TYPES: ['stick', 'coal', 'oak_planks'],
  VANILLA_CRAFTING_RECIPES: [
    { id: 'minecraft:stick', output: { item: 'stick' } },
    { id: 'minecraft:oak-planks', output: { item: 'oak_planks' } },
  ],
  VANILLA_SMELTING_RECIPES: [],
  VANILLA_BREWING_RECIPES: [],
  ENTITY_TYPES: ['zombie', 'creeper', 'arrow'],
  BIOME_TYPES: ['plains', 'snowy_plains'],
}

// The fixtures use block IDs the reference lists as block IDs, so the recipe
// output crosswalk needs PLANKS in the reference blocks.
const fixtureReference: ReferenceContentIds = {
  ...reference,
  blocks: [...reference.blocks, { id: 'PLANKS', key: 'oak_planks' }],
}

const measurementOf = (kernel: KernelRegistries, referenceIds: ReferenceContentIds, id: string) => {
  const found = measureContent(kernel, referenceIds).find((entry) => entry.id === id)
  if (found === undefined) throw new Error(`no measurement for ${id}`)
  return found
}

describe('reference content IDs file', () => {
  it('records the mc-compose commit it was generated from', () => {
    expect(referenceFile.source.repository).toBe('nerima-games/mc-compose')
    expect(referenceFile.source.path).toBe('docs/execution/reference-content-ids.md')
    expect(referenceFile.source.commit).toMatch(/^[0-9a-f]{40}$/)
  })

  it('holds the inventory sizes DoD-2 states', () => {
    expect(referenceFile.blocks).toHaveLength(120)
    expect(referenceFile.items).toHaveLength(124)
    expect(referenceFile.recipes).toHaveLength(112)
    expect(referenceFile.mobs).toHaveLength(20)
    expect(referenceFile.biomes).toHaveLength(13)
  })

  it('has no duplicate reference ID within a kind', () => {
    for (const rows of [referenceFile.blocks, referenceFile.items, referenceFile.recipes, referenceFile.mobs, referenceFile.biomes]) {
      expect(new Set(rows.map(({ id }) => id)).size).toBe(rows.length)
    }
  })

  it('rejects a file that does not match the schema', () => {
    expect(() => parseReferenceContentIds(JSON.stringify({ blocks: [] }))).toThrow()
  })
})

describe('measureContent', () => {
  it('measures the five kinds the kernel registers, against the real registries', () => {
    const measurements = measureContent(kernelRegistries, referenceFile)
    expect(measurements.map(({ id }) => id)).toEqual([...CONTENT_CHECK_IDS])
    expect(measurements.map(({ threshold }) => threshold)).toEqual([120, 124, 112, 20, 13])
    for (const { count } of measurements) expect(count).toBeGreaterThan(0)
  })

  it('reports nothing missing when every reference ID resolves and every recipe output matches', () => {
    for (const { id, missing } of measureContent(fixtureKernel, fixtureReference)) {
      expect({ id, missing }).toEqual({ id, missing: [] })
    }
  })

  it('names a reference block, item, mob or biome without a registered key', () => {
    const kernel: KernelRegistries = {
      ...fixtureKernel,
      BLOCK_REGISTRY: [{ definition: { type: 'stone' } }],
      ITEM_TYPES: ['stick'],
      ENTITY_TYPES: ['zombie'],
      BIOME_TYPES: ['plains'],
    }
    expect(measurementOf(kernel, fixtureReference, 'content/blocks').missing).toEqual(['WOOD (oak_log)', 'PLANKS (oak_planks)'])
    expect(measurementOf(kernel, fixtureReference, 'content/items').missing).toEqual(['COAL (coal)'])
    expect(measurementOf(kernel, fixtureReference, 'content/mobs').missing).toEqual(['Creeper (creeper)'])
    expect(measurementOf(kernel, fixtureReference, 'content/biomes').missing).toEqual(['SNOW (snowy_plains)'])
  })

  it('counts every registered entry, not only the reference ones', () => {
    expect(measurementOf(fixtureKernel, fixtureReference, 'content/items').count).toBe(3)
    expect(measurementOf(fixtureKernel, fixtureReference, 'content/blocks').count).toBe(3)
  })

  it('counts a recipe once when crafting, smelting and brewing share its ID', () => {
    const kernel: KernelRegistries = {
      ...fixtureKernel,
      VANILLA_SMELTING_RECIPES: [{ id: 'minecraft:stick', output: { item: 'stick' } }],
      VANILLA_BREWING_RECIPES: [{ id: 'minecraft:awkward_potion', output: 'awkward_potion' }],
    }
    expect(measurementOf(kernel, fixtureReference, 'content/recipes').count).toBe(3)
  })

  it('counts only the reference mobs that resolve, not every entity type', () => {
    expect(measurementOf(fixtureKernel, fixtureReference, 'content/mobs').count).toBe(2)
  })

  it('fails a recipe whose key is not registered', () => {
    const kernel: KernelRegistries = {
      ...fixtureKernel,
      VANILLA_CRAFTING_RECIPES: [{ id: 'minecraft:stick', output: { item: 'stick' } }],
    }
    expect(measurementOf(kernel, fixtureReference, 'content/recipes').missing).toEqual([
      'wood-to-planks (minecraft:oak-planks: 未登録)',
    ])
  })

  it('fails a recipe whose registered output differs from the reference output', () => {
    const kernel: KernelRegistries = {
      ...fixtureKernel,
      VANILLA_CRAFTING_RECIPES: [
        { id: 'minecraft:stick', output: { item: 'coal' } },
        { id: 'minecraft:oak-planks', output: { item: 'oak_planks' } },
      ],
    }
    expect(measurementOf(kernel, fixtureReference, 'content/recipes').missing).toEqual([
      'planks-to-sticks (minecraft:stick: 出力 coal、期待 stick)',
    ])
  })

  it('compares a brewing recipe by its plain output item', () => {
    const referenceIds: ReferenceContentIds = {
      ...fixtureReference,
      items: [...fixtureReference.items, { id: 'POTION_AWKWARD', key: 'awkward_potion' }],
      recipes: [{ id: 'bottle-and-nether-wart-to-awkward', key: 'minecraft:awkward_potion', output: 'POTION_AWKWARD' }],
    }
    const kernel: KernelRegistries = {
      ...fixtureKernel,
      VANILLA_BREWING_RECIPES: [{ id: 'minecraft:awkward_potion', output: 'awkward_potion' }],
    }
    expect(measurementOf(kernel, referenceIds, 'content/recipes').missing).toEqual([])
  })

  it('fails a recipe whose reference output is not in the reference IDs', () => {
    const referenceIds: ReferenceContentIds = {
      ...fixtureReference,
      recipes: [{ id: 'planks-to-sticks', key: 'minecraft:stick', output: 'NO_SUCH_ITEM' }],
    }
    expect(measurementOf(fixtureKernel, referenceIds, 'content/recipes').missing).toEqual([
      'planks-to-sticks (出力 NO_SUCH_ITEM が参照 ID に無い)',
    ])
  })
})

describe('toStatusChecks', () => {
  const measuredAt = '2026-12-11T00:00:00.000Z'

  it('passes only when the count reaches the threshold and nothing is missing', () => {
    const checks = toStatusChecks(
      [
        { id: 'content/blocks', count: 120, threshold: 120, missing: [] },
        { id: 'content/items', count: 123, threshold: 124, missing: [] },
        { id: 'content/mobs', count: 500, threshold: 20, missing: ['Zombie (zombie)'] },
      ],
      reference,
      measuredAt,
    )
    expect(checks.map(({ id, verdict }) => [id, verdict])).toEqual([
      ['content/blocks', 'pass'],
      ['content/items', 'fail'],
      ['content/mobs', 'fail'],
    ])
  })

  it('writes the status/v1 fields, the missing IDs and the reference commit', () => {
    const [check] = toStatusChecks(
      [{ id: 'content/mobs', count: 19, threshold: 20, missing: ['Bee (bee)'] }],
      reference,
      measuredAt,
    )
    expect(check).toMatchObject({
      id: 'content/mobs',
      group: 'content',
      owner: 'mc-kernel',
      verdict: 'fail',
      value: 19,
      threshold: '≥20',
      unit: 'mobs',
      evidence: [],
      testRef: { file: 'test/content-counts.test.ts' },
      measuredAt,
    })
    expect(check?.reason).toContain('登録数 19 がしきい値 20 に届かない')
    expect(check?.reason).toContain('Bee (bee)')
    expect(check?.reason).toContain(COMMIT)
  })

  it('states that recipe inputs were not compared', () => {
    const [check] = toStatusChecks([{ id: 'content/recipes', count: 112, threshold: 112, missing: [] }], reference, measuredAt)
    expect(check?.verdict).toBe('pass')
    expect(check?.title).toContain('出力のみの照合')
    expect(check?.reason).toContain('入力は照合していない')
  })

  it('keeps the reason under the status/v1 text limit when many IDs are missing', () => {
    const missing = Array.from({ length: 400 }, (_unused, index) => `RECIPE_NUMBER_${String(index)} (minecraft:recipe-${String(index)}: 未登録)`)
    const [check] = toStatusChecks([{ id: 'content/recipes', count: 0, threshold: 112, missing }], reference, measuredAt)
    expect(check?.reason?.length).toBeLessThan(4_096)
    expect(check?.reason).toMatch(/ほか \d+ 件/)
  })
})

describe('parseReferenceContentIds (markdown)', () => {
  const markdown = [
    '# Reference content IDs',
    '## Block IDs',
    '| Reference ID | mc-kernel key | Registration | Reference ID | mc-kernel key | Registration |',
    '| --- | --- | --- | --- | --- | --- |',
    '| `AIR` | `air` | `present` | `WOOD` | `oak_log` | `present` |',
    '| `STONE` | `stone` | `present` |  |  |  |',
    '## Item IDs',
    '| Reference ID | mc-kernel key | v0.19.0 status | Reference ID | mc-kernel key | v0.19.0 status |',
    '| --- | --- | --- | --- | --- | --- |',
    '| `STICKS` | `stick` | `present` |  |  |  |',
    '## Recipe IDs',
    '| Reference Recipe ID | Reference output item ID | mc-kernel recipe key | PR #91 head |',
    '|---|---|---|---|',
    '| `wood-to-planks` | `PLANKS` | `minecraft:oak-planks` | registered at PR #91 head |',
    '## Mob IDs',
    '| Reference EntityType | Expected mx-gameplay key | Reference EntityType | Expected mx-gameplay key |',
    '| --- | --- | --- | --- |',
    '| `Zombie` | `zombie` | `ZombieVillager` | `zombie_villager` |',
    '## Biome IDs',
    '| Reference BiomeType | mc-worldgen key | Registration | Reference BiomeType | mc-worldgen key | Registration |',
    '| --- | --- | --- | --- | --- | --- |',
    '| `PLAINS` | `PLAINS` | `present` | `MOUNTAINS` | `MOUNTAINS` | `present` |',
    '| `SNOW` | `SNOW` | `present` | `FLOWER_FOREST` | `FLOWER_FOREST` | `present` |',
    '',
  ].join('\n')

  it('reads side-by-side tables, the recipe table and the biome key mapping', () => {
    const parsed = parseReferenceMarkdown(markdown, COMMIT)
    expect(parsed.source.commit).toBe(COMMIT)
    expect(parsed.blocks).toEqual([{ id: 'AIR', key: 'air' }, { id: 'WOOD', key: 'oak_log' }, { id: 'STONE', key: 'stone' }])
    expect(parsed.items).toEqual([{ id: 'STICKS', key: 'stick' }])
    expect(parsed.recipes).toEqual([{ id: 'wood-to-planks', output: 'PLANKS', key: 'minecraft:oak-planks' }])
    expect(parsed.mobs).toEqual([{ id: 'Zombie', key: 'zombie' }, { id: 'ZombieVillager', key: 'zombie_villager' }])
    expect(parsed.biomes).toEqual([
      { id: 'PLAINS', key: 'plains' },
      { id: 'MOUNTAINS', key: 'windswept_hills' },
      { id: 'SNOW', key: 'snowy_plains' },
      { id: 'FLOWER_FOREST', key: 'flower_forest' },
    ])
  })

  it('rejects a commit that is not a 40-digit SHA', () => {
    expect(() => parseReferenceMarkdown(markdown, 'main')).toThrow(/40-digit/)
  })

  it('rejects a document that lacks a section', () => {
    expect(() => parseReferenceMarkdown('## Block IDs\n', COMMIT)).toThrow(/section .* not found/)
  })
})
