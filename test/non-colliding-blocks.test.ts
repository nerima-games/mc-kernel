import { describe, expect, it } from 'vitest'
import { Option, Result } from 'effect'
import { blockIdOf, propertyOfBlockId } from '../src/domain/block/block-registry'

describe('blocks without collision', () => {
  it.each([
    'snow',
    'wheat_crop',
    'potato_crop',
    'nether_wart_crop',
    'redstone_wire',
    'redstone_torch',
    'lever',
    'stone_button',
    'end_gateway',
    'redstone_wall_torch',
  ] as const)('%s has no collision shape', (type) => {
    const blockId = Option.getOrThrow(blockIdOf(type))
    expect(Result.getOrThrow(propertyOfBlockId(blockId, 'collisionShape'))).toBe('none')
  })
})
