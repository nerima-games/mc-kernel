import { Option, Result } from 'effect'
import { describe, expect, it } from 'vitest'
import { blockIdOf, capabilityOfBlockId, propertyOfBlockId } from '../src/domain/block/block-registry.js'
import { blockOfPlaceableItem, itemOfBlock } from '../src/domain/block/block-item.js'

describe('new tree blocks', () => {
  it('preserves the log and leaf properties used by mining and fire', () => {
    for (const species of ['spruce', 'jungle', 'acacia'] as const) {
      const log = `${species}_log` as const
      const leaves = `${species}_leaves` as const
      for (const type of [log, leaves] as const) {
        const id = Option.getOrThrow(blockIdOf(type))
        expect(Result.getOrThrow(capabilityOfBlockId(id, 'flammable'))).toBe(true)
        expect(itemOfBlock(type)).toBe(type)
        expect(blockOfPlaceableItem(type)).toBe(type)
        expect(Result.getOrThrow(propertyOfBlockId(id, 'harvestTool')).category).toBe(type === log ? 'axe' : 'shears')
      }
    }
  })
})
