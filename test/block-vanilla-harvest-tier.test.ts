import { describe, expect, it } from 'vitest'
import { Option, Result } from 'effect'
import type { HarvestTier } from '../src/domain/block/block-harvest'
import { blockIdOf, dropOfBlockId, propertyOfBlockId } from '../src/domain/block/block-registry'
import type { BlockType } from '../src/domain/block/block-type'

const idOf = (type: BlockType) => Option.getOrThrow(blockIdOf(type))
const harvestToolOf = (type: BlockType) => Result.getOrThrow(propertyOfBlockId(idOf(type), 'harvestTool'))
const dropWith = (type: BlockType, heldTier: HarvestTier) =>
  Result.getOrThrow(dropOfBlockId(idOf(type), { heldTier }))?.item

// The lowest pickaxe in each block's vanilla `harvestTools` list
// (minecraft-data 26.1, the same pin as scripts/generate-block-hardness.ts).
const VANILLA_PICKAXE_TIERS: ReadonlyArray<readonly [BlockType, HarvestTier]> = [
  ['granite', 'wooden'],
  ['diorite', 'wooden'],
  ['andesite', 'wooden'],
  ['deepslate', 'wooden'],
  ['sandstone', 'wooden'],
  ['prismarine', 'wooden'],
  ['coal_block', 'wooden'],
  ['iron_block', 'stone'],
  ['gold_block', 'iron'],
  ['diamond_block', 'iron'],
  ['redstone_block', 'wooden'],
  ['lapis_block', 'stone'],
  ['emerald_block', 'iron'],
  ['observer', 'wooden'],
  ['dispenser', 'wooden'],
  ['dropper', 'wooden'],
  ['hopper', 'wooden'],
  ['end_stone', 'wooden'],
  ['end_stone_bricks', 'wooden'],
  ['purpur_block', 'wooden'],
  ['purpur_pillar', 'wooden'],
  ['purpur_slab', 'wooden'],
  ['purpur_stairs', 'wooden'],
  ['furnace', 'wooden'],
  ['enchanting_table', 'wooden'],
  ['nether_brick', 'wooden'],
  ['netherrack', 'wooden'],
]

describe('blocks that vanilla only yields to a pickaxe', () => {
  it.each(VANILLA_PICKAXE_TIERS)('%s needs a %s pickaxe', (type, minTier) => {
    expect(harvestToolOf(type)).toStrictEqual({ category: 'pickaxe', minTier })
  })

  it('drops a coal block for a wooden pickaxe and nothing for bare hands', () => {
    expect(dropWith('coal_block', 'none')).toBeUndefined()
    expect(dropWith('coal_block', 'wooden')).toBe('coal_block')
  })

  it('drops a diamond block for an iron pickaxe and nothing for a stone one', () => {
    expect(dropWith('diamond_block', 'stone')).toBeUndefined()
    expect(dropWith('diamond_block', 'iron')).toBe('diamond_block')
  })
})
