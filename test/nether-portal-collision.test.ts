import { describe, expect, it } from 'vitest'
import { Option, Result } from 'effect'
import { blockIdOf, propertyOfBlockId } from '../src/domain/block/block-registry'

const collisionShapeOf = (type: 'nether_portal' | 'stone') => {
  const blockId = Option.getOrThrow(blockIdOf(type))
  return Result.getOrThrow(propertyOfBlockId(blockId, 'collisionShape'))
}

describe('nether portal collision', () => {
  it('lets a body walk into a lit portal cell', () => {
    expect(collisionShapeOf('nether_portal')).toBe('none')
  })

  it('keeps the default full cube for ordinary blocks', () => {
    expect(collisionShapeOf('stone')).toBe('full')
  })
})
