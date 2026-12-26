import { describe, expect, it } from 'vitest'
import { Option, Result } from 'effect'
import { BlockId, blockIdOf, blockTypeOfId } from '../src/domain/block/block-registry.js'
import { blockOfPlaceableItem, itemOfBlock } from '../src/domain/block/block-item.js'

describe('cooking blocks', () => {
  it.each([['smoker', 129], ['blast_furnace', 130]] as const)('registers %s with a stable block and item identity', (type, id) => {
    expect(Option.getOrThrow(blockIdOf(type))).toBe(id)
    expect(Result.getOrThrow(blockTypeOfId(BlockId(id)))).toBe(type)
    expect(blockOfPlaceableItem(type)).toBe(type)
    expect(itemOfBlock(type)).toBe(type)
  })
})
