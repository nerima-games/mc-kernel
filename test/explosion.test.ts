import { describe, expect, it } from 'vitest'
import { Result } from 'effect'
import { blockIdOf, propertyOfBlockId } from '../src/domain/block/block-registry'
import { BlockId } from '../src/domain/block/block-registry-types'
import {
  ExplosionExposure,
  ExplosionBlockCount,
  ExplosionEntityCount,
  ExplosionRadius,
  ExplosionRayStepCount,
} from '../src/domain/entity/explosion'
import { optionValue, resultValue } from './block-result-helpers.js'

const expectBrandFailure = <A>(result: Result.Result<A, unknown>, message: string) => {
  expect(Result.isFailure(result)).toBe(true)
  if (Result.isFailure(result)) {
    expect(result.failure).toMatchObject({
      _tag: 'BrandError',
      name: 'BrandError',
    })
    expect(result.failure).toHaveProperty('message', message)
  }
}

describe('explosion vocabulary', () => {
  it('returns finite vanilla resistances for high-resistance blocks', () => {
    for (const [type, resistance] of [['bedrock', 3_600_000], ['obsidian', 1200]] as const) {
      expect(resultValue(propertyOfBlockId(optionValue(blockIdOf(type)), 'blastResistance'))).toBe(resistance)
    }
  })

  it('returns vanilla resistance for ordinary blocks', () => {
    expect(resultValue(propertyOfBlockId(optionValue(blockIdOf('stone')), 'blastResistance'))).toBe(6)
    expect(resultValue(propertyOfBlockId(optionValue(blockIdOf('dirt')), 'blastResistance'))).toBe(0.5)
  })

  it('uses zero resistance for an unregistered block id', () => {
    expect(resultValue(propertyOfBlockId(BlockId(65_535), 'blastResistance'))).toBe(0)
  })

  it('validates explosion quantities at their inclusive and exclusive boundaries', () => {
    expect(ExplosionRadius(0)).toBe(0)
    expect(ExplosionRadius(Number.MAX_VALUE)).toBe(Number.MAX_VALUE)
    expectBrandFailure(ExplosionRadius.result(-Number.EPSILON), 'ExplosionRadius must be finite and non-negative, received -2.220446049250313e-16')
    expectBrandFailure(ExplosionRadius.result(Number.POSITIVE_INFINITY), 'ExplosionRadius must be finite and non-negative, received Infinity')
    expectBrandFailure(ExplosionRadius.result(Number.NaN), 'ExplosionRadius must be finite and non-negative, received NaN')

    const boundaryValues = [0, Number.MAX_SAFE_INTEGER]
    for (const value of boundaryValues) {
      expect(ExplosionBlockCount(value)).toBe(value)
      expect(ExplosionRayStepCount(value)).toBe(value)
      expect(ExplosionEntityCount(value)).toBe(value)
    }
    expectBrandFailure(ExplosionBlockCount.result(-1), 'ExplosionBlockCount must be a non-negative safe integer, received -1')
    expectBrandFailure(ExplosionRayStepCount.result(1.5), 'ExplosionRayStepCount must be a non-negative safe integer, received 1.5')
    expectBrandFailure(
      ExplosionEntityCount.result(Number.MAX_SAFE_INTEGER + 1),
      `ExplosionEntityCount must be a non-negative safe integer, received ${Number.MAX_SAFE_INTEGER + 1}`,
    )

    expect(ExplosionExposure(0)).toBe(0)
    expect(ExplosionExposure(1)).toBe(1)
    expectBrandFailure(ExplosionExposure.result(-Number.EPSILON), 'ExplosionExposure must be finite and in [0, 1], received -2.220446049250313e-16')
    expectBrandFailure(ExplosionExposure.result(1 + Number.EPSILON), `ExplosionExposure must be finite and in [0, 1], received ${1 + Number.EPSILON}`)
    expectBrandFailure(ExplosionExposure.result(Number.NaN), 'ExplosionExposure must be finite and in [0, 1], received NaN')
  })
})
