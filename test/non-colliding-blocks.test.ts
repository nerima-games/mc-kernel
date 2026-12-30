import { describe, expect, it } from 'vitest'
import { Option, Result } from 'effect'
import { blockIdOf, propertyOfBlockId } from '../src/domain/block/block-registry'

describe('blocks without collision', () => {
  it.each([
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

describe('snow collision', () => {
  it('has full collision so snow terrain and igloo walls stay solid', () => {
    const blockId = Option.getOrThrow(blockIdOf('snow'))
    expect(Result.getOrThrow(propertyOfBlockId(blockId, 'collisionShape'))).toBe('full')
  })
})
