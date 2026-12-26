import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as Result from 'effect/Result'
import * as Schema from 'effect/Schema'
import { blockIdOf, propertyOfBlockId } from '../src/domain/block/block-registry'
import { BLOCK_TYPES, isBlockType, type BlockType } from '../src/domain/block/block-type'
import { EXTENSION_SOURCES, NO_VANILLA_BLOCK, sourceOf } from '../scripts/generate-block-hardness.js'
import { optionValue, resultValue } from './block-result-helpers'

// Regenerate the fixture with `pnpm generate:block-hardness`. It is derived
// from the pinned minecraft-data and misode/mcmeta files named in that script.
const FIXTURE_URL = new URL('./fixtures/vanilla-26-3-block-properties.json', import.meta.url)

const fixtureRow = Schema.Union([
  Schema.Struct({
    source: Schema.String,
    hardness: Schema.Number,
    resistance: Schema.Number,
    toolCategory: Schema.Literals(['pickaxe', 'axe', 'shovel', 'hoe', 'none']),
  }),
  Schema.Struct({ source: Schema.Null }),
])

const decoded = Schema.decodeUnknownResult(Schema.Record(Schema.String, fixtureRow))(
  JSON.parse(readFileSync(FIXTURE_URL, 'utf8')),
)
const fixture = resultValue(Result.mapError(decoded, String))

const registryHardness = (type: BlockType): number =>
  resultValue(propertyOfBlockId(optionValue(blockIdOf(type)), 'hardness'))
const registryBlastResistance = (type: BlockType): number =>
  resultValue(propertyOfBlockId(optionValue(blockIdOf(type)), 'blastResistance'))
const registryCategory = (type: BlockType): string =>
  resultValue(propertyOfBlockId(optionValue(blockIdOf(type)), 'harvestTool')).category

describe('block hardness and tool category against the vanilla fixture', () => {
  it('covers exactly the kernel block roster, so a new block cannot ship without a source row', () => {
    expect(BLOCK_TYPES.length).toBeGreaterThan(0)
    expect(Object.keys(fixture).sort()).toEqual([...BLOCK_TYPES].sort())
  })

  it('has registry hardness equal to the vanilla destroy time for every sourced block', () => {
    let compared = 0
    for (const type of BLOCK_TYPES) {
      const row = fixture[type]
      if (row === undefined || row.source === null) continue
      expect(registryHardness(type), type).toBe(row.hardness)
      compared++
    }
    expect(compared).toBe(BLOCK_TYPES.length - 1)
  })

  it('gives the vanilla resistance to exactly the blocks no vanilla explosion breaks', () => {
    // Vanilla resistances jump from 9 to 100. The strongest explosion, power 7,
    // breaks 9 beside it and never 100. Blocks of 9 or less keep the default 0.
    const withstanding: Array<string> = []
    for (const type of BLOCK_TYPES) {
      const row = fixture[type]
      if (row === undefined || row.source === null || row.resistance < 100) {
        expect(registryBlastResistance(type), type).toBe(0)
        if (row !== undefined && row.source !== null) expect(row.resistance, type).toBeLessThanOrEqual(9)
        continue
      }
      withstanding.push(type)
      // These two were Infinity before the column was sourced and stay unbreakable at any power.
      const unbreakable = type === 'bedrock' || type === 'obsidian'
      expect(registryBlastResistance(type), type).toBe(unbreakable ? Number.POSITIVE_INFINITY : row.resistance)
    }
    expect(withstanding.sort()).toEqual([
      'anvil', 'bedrock', 'enchanting_table', 'end_gateway', 'end_portal', 'end_portal_frame',
      'end_portal_frame_filled', 'ender_chest', 'lava', 'obsidian', 'water',
    ])
  })

  it('has the registry tool category equal to the vanilla mineable tag wherever the tag names one', () => {
    let designated = 0
    const conflicts: Array<string> = []
    for (const type of BLOCK_TYPES) {
      const row = fixture[type]
      if (row === undefined || row.source === null || row.toolCategory === 'none') continue
      designated++
      if (registryCategory(type) !== row.toolCategory) conflicts.push(`${type}:${registryCategory(type)}!=${row.toolCategory}`)
    }
    expect(designated).toBeGreaterThan(0)
    // The four leaf types are known conflicts: the kernel gates leaves on shears
    // while the vanilla tag says hoe. An existing category is never overridden.
    expect(conflicts).toEqual([
      'oak_leaves:shears!=hoe',
      'spruce_leaves:shears!=hoe',
      'jungle_leaves:shears!=hoe',
      'acacia_leaves:shears!=hoe',
    ])
  })

  it('treats end_crystal as the one named block without a vanilla source', () => {
    expect(NO_VANILLA_BLOCK).toBe('end_crystal')
    const withoutSource = Object.entries(fixture).filter(([, row]) => row.source === null).map(([type]) => type)
    expect(withoutSource).toEqual([NO_VANILLA_BLOCK])
    // An entity, not a block: its registry value is left as it was.
    expect(registryHardness('end_crystal')).toBe(0)
  })

  it('records each kernel-only extension type against the vanilla block it maps to', () => {
    const extensions = Object.keys(EXTENSION_SOURCES)
    expect(extensions).toHaveLength(11)
    for (const type of extensions) {
      expect(fixture[type], type).toMatchObject({ source: EXTENSION_SOURCES[type] })
      expect(isBlockType(type), type).toBe(true)
    }
    for (const type of BLOCK_TYPES) {
      if (extensions.includes(type) || type === NO_VANILLA_BLOCK) continue
      expect(fixture[type], type).toMatchObject({ source: type })
      expect(sourceOf(type)).toBe(type)
    }
  })

  it('designates chest as an axe block and the unbreakable blocks as -1', () => {
    expect(registryCategory('chest')).toBe('axe')
    for (const type of ['bedrock', 'end_portal_frame', 'end_portal_frame_filled', 'end_portal', 'end_gateway', 'nether_portal'] as const) {
      expect(registryHardness(type), type).toBe(-1)
    }
  })
})
