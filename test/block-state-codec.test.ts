import * as fc from 'fast-check'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Result, Schema } from 'effect'
import { describe, expect, it } from 'vitest'
import * as kernel from '../src/index.js'
import { blockIdOf, BLOCK_IDS, BLOCK_REGISTRY } from '../src/domain/block/block-registry.js'
import { BlockId } from '../src/domain/block/block-registry-types.js'
import type { BlockStateDefinition } from '../src/domain/block/block-state-codec.js'
import type { BlockStateSlotDefinition } from '../src/domain/block/block-state-definition-data.js'
import { optionValue, resultValue } from './block-result-helpers.js'

type VanillaBlockState = {
  readonly properties: Readonly<Record<string, readonly string[]>>
  readonly defaults: Readonly<Record<string, string>>
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((entry) => typeof entry === 'string')

const isStringRecord = (value: unknown): value is Record<string, string> =>
  isRecord(value) && Object.values(value).every((entry) => typeof entry === 'string')

const readVanillaBlockStates = (input: unknown): Readonly<Record<string, VanillaBlockState>> => {
  if (!isRecord(input)) throw new Error('Vanilla block-state golden must be an object')

  const entries: [string, VanillaBlockState][] = []
  for (const [blockId, rawState] of Object.entries(input)) {
    if (!Array.isArray(rawState) || rawState.length !== 2) {
      throw new Error(`Vanilla block-state golden has an invalid row for ${blockId}`)
    }

    const [rawProperties, defaults] = rawState
    if (!isRecord(rawProperties) || !isStringRecord(defaults)) {
      throw new Error(`Vanilla block-state golden has invalid properties for ${blockId}`)
    }

    const properties: Record<string, readonly string[]> = {}
    for (const [property, values] of Object.entries(rawProperties)) {
      if (!isStringArray(values)) {
        throw new Error(`Vanilla block-state golden has invalid ${blockId}.${property} values`)
      }
      properties[property] = values
    }
    entries.push([blockId, { properties, defaults }])
  }
  return Object.fromEntries(entries)
}

const vanillaBlockStates = readVanillaBlockStates(
  JSON.parse(readFileSync(join(process.cwd(), 'test/golden/vanilla-block.json'), 'utf8')),
)

type WikiStateExpectation = Readonly<{
  properties: Readonly<Record<string, ReadonlyArray<string | boolean>>>
  defaults: Readonly<Record<string, string | boolean>>
}>

// Transcribed independently from the Java Edition Minecraft Wiki Block states tables:
// https://minecraft.wiki/w/Sticky_Piston#Block_states
// https://minecraft.wiki/w/Redstone_Wall_Torch#Block_states
const WIKI_REDSTONE_VARIANT_STATES: ReadonlyArray<readonly [kernel.BlockType, WikiStateExpectation]> = [
  ['sticky_piston', {
    properties: {
      extended: [false, true],
      facing: ['down', 'east', 'north', 'south', 'up', 'west'],
    },
    defaults: { extended: false, facing: 'north' },
  }],
  ['redstone_wall_torch', {
    properties: {
      facing: ['east', 'north', 'south', 'west'],
      lit: [true, false],
    },
    defaults: { facing: 'north', lit: true },
  }],
]

const VANILLA_ID_ALIASES = new Map<string, string>([
  ['bed', 'white_bed'],
  ['door', 'oak_door'],
  ['door_open', 'oak_door'],
  ['end_portal_frame_filled', 'end_portal_frame'],
  ['nether_brick', 'nether_bricks'],
  ['nether_wart_crop', 'nether_wart'],
  ['potato_crop', 'potatoes'],
  ['pressure_plate', 'stone_pressure_plate'],
  ['redstone_lamp_lit', 'redstone_lamp'],
  ['sapling', 'oak_sapling'],
  ['wheat_crop', 'wheat'],
])

const ID_FIXED_PROPERTIES = new Map<string, ReadonlySet<string>>([
  ['door_open', new Set(['open'])],
  ['end_portal_frame', new Set(['eye'])],
  ['end_portal_frame_filled', new Set(['eye'])],
  ['redstone_lamp', new Set(['lit'])],
  ['redstone_lamp_lit', new Set(['lit'])],
])

const blockId = (blockType: kernel.BlockType) => optionValue(blockIdOf(blockType))

const BLOCK_STATE_CODEC_FAILURE_REASONS = new Set([
  'invalid-block-id',
  'unknown-block-id',
  'invalid-state',
  'unsupported-property',
  'invalid-property-value',
  'invalid-encoded-value',
  'reserved-code',
])

const bitWidthOf = (definition: BlockStateDefinition): number =>
  definition.slots.reduce((width, slot) => width + Math.ceil(Math.log2(slot.values.length)), 0)

const valuesWithSlot = (
  definition: BlockStateDefinition,
  slot: BlockStateSlotDefinition,
  value: unknown,
): Record<string, unknown> => {
  const values: Record<string, unknown> = { ...definition.defaultState }
  if (slot.property === 'connections') {
    const connections: Record<string, unknown> = { ...definition.defaultState.connections }
    values['connections'] = { ...connections, [slot.direction]: value }
  } else {
    values[slot.property] = value
  }
  return values
}

const valuesWithSlots = (
  definition: BlockStateDefinition,
  slotValues: ReadonlyArray<unknown>,
): Record<string, unknown> => {
  const values: Record<string, unknown> = {}
  const connections: Record<string, unknown> = {}
  definition.slots.forEach((slot, index) => {
    const value = slotValues[index]
    if (slot.property === 'connections') {
      connections[slot.direction] = value
    } else {
      values[slot.property] = value
    }
  })
  if (Object.keys(connections).length > 0) values['connections'] = connections
  return values
}

const expectCodecFailure = <Value>(
  result: Result.Result<Value, kernel.BlockStateCodecFailure>,
  reason?: kernel.BlockStateCodecFailure['reason'],
): void => {
  expect(Result.isFailure(result)).toBe(true)
  if (Result.isFailure(result)) {
    expect(result.failure._tag).toBe('BlockStateCodecFailure')
    if (reason !== undefined) expect(result.failure.reason).toBe(reason)
  }
}

describe('block-state codec', () => {
  it('defines state for all 63 stateful block types and defaults every id to zero', () => {
    expect(BLOCK_IDS).toHaveLength(131)
    expect(kernel.BLOCK_STATE_TYPES).toHaveLength(63)
    expect(new Set(kernel.BLOCK_STATE_TYPES).size).toBe(63)
    expect(kernel.BLOCK_STATE_MAX_USED_BITS).toBe(12)

    for (const entry of BLOCK_REGISTRY) {
      const definition = resultValue(kernel.blockStateDefinitionOf(entry.id))
      expect(definition.blockType).toBe(entry.definition.type)
      expect(bitWidthOf(definition)).toBeLessThanOrEqual(kernel.BLOCK_STATE_ENCODING_BITS)

      const defaults = resultValue(kernel.defaultBlockState(entry.id))
      expect(defaults).toStrictEqual(definition.defaultState)
      expect(Object.isFrozen(defaults)).toBe(true)
      if (defaults.connections !== undefined) expect(Object.isFrozen(defaults.connections)).toBe(true)
      const encoded = resultValue(kernel.encodeBlockState(entry.id, {}))
      expect(encoded).toBe(0)
      const decoded = resultValue(kernel.decodeBlockState(entry.id, encoded))
      expect(decoded).toStrictEqual(defaults)
      expect(Object.isFrozen(decoded)).toBe(true)
      if (decoded.connections !== undefined) expect(Object.isFrozen(decoded.connections)).toBe(true)

      const schemaDecoded = Schema.decodeUnknownResult(kernel.BlockStateValuesSchema)(defaults)
      expect(Result.isSuccess(schemaDecoded)).toBe(true)
    }
  })

  it('matches all 131 kernel block types against vanilla properties, values, and defaults', () => {
    expect(BLOCK_REGISTRY).toHaveLength(131)

    for (const entry of BLOCK_REGISTRY) {
      const blockType = entry.definition.type
      const definition = resultValue(kernel.blockStateDefinitionOf(entry.id))
      const vanillaId = blockType === 'end_crystal'
        ? undefined
        : VANILLA_ID_ALIASES.get(blockType) ?? blockType

      if (vanillaId === undefined) {
        expect(blockType).toBe('end_crystal')
        expect(definition.slots).toStrictEqual([])
        continue
      }

      const vanillaState = vanillaBlockStates[vanillaId]
      expect(vanillaState, `missing vanilla block state for ${blockType} -> ${vanillaId}`).toBeDefined()
      if (vanillaState === undefined) continue

      const fixedProperties = ID_FIXED_PROPERTIES.get(blockType) ?? new Set<string>()
      const expectedProperties = Object.keys(vanillaState.properties)
        .filter((property) => !fixedProperties.has(property))
        .sort()
      const slotProperties = definition.slots
        .map((slot) => slot.property === 'connections' ? slot.direction : slot.property)
        .sort()
      expect(slotProperties, `property coverage for ${blockType}`).toEqual(expectedProperties)

      for (const slot of definition.slots) {
        const property = slot.property === 'connections' ? slot.direction : slot.property
        expect(slot.values.map(String).sort(), `${blockType}.${property} values`).toEqual(
          [...(vanillaState.properties[property] ?? [])].sort(),
        )
        expect(String(slot.values[0]), `${blockType}.${property} default`).toBe(
          vanillaState.defaults[property],
        )
      }
    }
  })

  it('matches the Wiki Block states values and defaults for the added redstone variants', () => {
    for (const [blockType, expected] of WIKI_REDSTONE_VARIANT_STATES) {
      const definition = resultValue(kernel.blockStateDefinitionOf(blockId(blockType)))
      const actualProperties = new Map<string, ReadonlyArray<unknown>>(definition.slots.map((slot) => [
        slot.property === 'connections' ? slot.direction : slot.property,
        slot.values,
      ]))

      expect([...actualProperties.keys()].sort()).toEqual(Object.keys(expected.properties).sort())
      for (const [property, values] of Object.entries(expected.properties)) {
        const actualValues = actualProperties.get(property)
        expect(actualValues?.map(String).sort(), `${blockType}.${property} values`).toEqual(
          values.map(String).sort(),
        )
        expect(String(actualValues?.[0]), `${blockType}.${property} default`).toBe(
          String(expected.defaults[property]),
        )
      }
    }
  })

  it('property: round-trips Wiki-allowed states for the added redstone variants', () => {
    for (const [blockType, expected] of WIKI_REDSTONE_VARIANT_STATES) {
      const id = blockId(blockType)
      const properties = Object.entries(expected.properties)
      const stateArbitrary = fc.tuple(
        ...properties.map(([, values]) => fc.constantFrom(...values)),
      ).map((values) => Object.fromEntries(properties.map(([property], index) => [property, values[index]])))

      fc.assert(fc.property(stateArbitrary, (state) => {
        const encoded = kernel.encodeBlockState(id, state)
        expect(Result.isSuccess(encoded)).toBe(true)
        if (Result.isFailure(encoded)) return false

        const decoded = kernel.decodeBlockState(id, encoded.success)
        expect(Result.isSuccess(decoded)).toBe(true)
        if (Result.isFailure(decoded)) return false

        expect(decoded.success).toStrictEqual(state)
        return true
      }), { numRuns: 100 })
    }
  })

  it('round-trips every allowed value in every block-specific slot', () => {
    for (const entry of BLOCK_REGISTRY) {
      const definition = resultValue(kernel.blockStateDefinitionOf(entry.id))
      for (const slot of definition.slots) {
        for (const value of slot.values) {
          const input = valuesWithSlot(definition, slot, value)
          const encoded = resultValue(kernel.encodeBlockState(entry.id, input))
          const decoded = resultValue(kernel.decodeBlockState(entry.id, encoded))
          expect(decoded).toStrictEqual(input)
          expect(Result.isSuccess(Schema.decodeUnknownResult(kernel.BlockStateValuesSchema)(decoded))).toBe(true)
        }
      }
    }
  })

  it('property: round-trips generated valid states for every stateful block', () => {
    for (const entry of BLOCK_REGISTRY) {
      const definition = resultValue(kernel.blockStateDefinitionOf(entry.id))
      if (definition.slots.length === 0) continue

      const valuesArbitrary = fc.tuple(
        ...definition.slots.map((slot) => fc.constantFrom(...slot.values)),
      ).map((slotValues) => valuesWithSlots(definition, slotValues))

      fc.assert(
        fc.property(valuesArbitrary, (values) => {
          const encoded = resultValue(kernel.encodeBlockState(entry.id, values))
          const decoded = resultValue(kernel.decodeBlockState(entry.id, encoded))
          expect(decoded).toStrictEqual(values)
          expect(Result.isSuccess(Schema.decodeUnknownResult(kernel.BlockStateValuesSchema)(decoded))).toBe(true)
          return true
        }),
        { numRuns: 100 },
      )
    }
  })

  it('packs redstone wire slots from least to most significant bits', () => {
    const wireId = blockId('redstone_wire')
    expect(resultValue(kernel.encodeBlockState(wireId, { connections: { north: 'up' } }))).toBe(1)
    expect(resultValue(kernel.encodeBlockState(wireId, { connections: { north: 'side' } }))).toBe(2)
    expect(resultValue(kernel.encodeBlockState(wireId, { connections: { east: 'up' } }))).toBe(4)
    expect(resultValue(kernel.encodeBlockState(wireId, { connections: { south: 'up' } }))).toBe(16)
    expect(resultValue(kernel.encodeBlockState(wireId, { connections: { west: 'up' } }))).toBe(64)
    expect(resultValue(kernel.encodeBlockState(wireId, { power: 1 }))).toBe(256)
    expect(resultValue(kernel.encodeBlockState(wireId, { power: 15 }))).toBe(3840)
  })

  it('resolves ID-fixed properties together with codec state', () => {
    const doorId = blockId('door')
    const closedDoor = resultValue(kernel.encodeBlockState(doorId, { open: false }))
    const openDoor = resultValue(kernel.encodeBlockState(doorId, { open: true }))
    expect(resultValue(kernel.effectiveBlockStateOf(doorId, closedDoor)).open).toBe(false)
    expect(resultValue(kernel.effectiveBlockStateOf(doorId, openDoor)).open).toBe(true)

    const openDoorId = blockId('door_open')
    const openDoorState = resultValue(kernel.encodeBlockState(openDoorId, { facing: 'east' }))
    expect(resultValue(kernel.effectiveBlockStateOf(openDoorId, openDoorState))).toMatchObject({
      facing: 'east',
      open: true,
    })

    const emptyFrameId = blockId('end_portal_frame')
    const emptyFrameState = resultValue(kernel.encodeBlockState(emptyFrameId, { facing: 'west' }))
    expect(resultValue(kernel.effectiveBlockStateOf(emptyFrameId, emptyFrameState))).toMatchObject({
      eye: false,
      facing: 'west',
    })

    const filledFrameId = blockId('end_portal_frame_filled')
    const filledFrameState = resultValue(kernel.encodeBlockState(filledFrameId, { facing: 'south' }))
    expect(resultValue(kernel.effectiveBlockStateOf(filledFrameId, filledFrameState))).toMatchObject({
      eye: true,
      facing: 'south',
    })

    const emptyState = Schema.decodeUnknownSync(kernel.EncodedBlockStateSchema)(0)
    expect(resultValue(kernel.effectiveBlockStateOf(blockId('redstone_lamp'), emptyState)).lit).toBe(false)
    expect(resultValue(kernel.effectiveBlockStateOf(blockId('redstone_lamp_lit'), emptyState)).lit).toBe(true)

    const wireId = blockId('redstone_wire')
    const wireState = resultValue(kernel.encodeBlockState(wireId, {
      connections: { north: 'side' },
      power: 15,
    }))
    const effectiveWire = resultValue(kernel.effectiveBlockStateOf(wireId, wireState))
    expect(effectiveWire).toMatchObject({ connections: { north: 'side' }, power: 15 })
    expect(Object.isFrozen(effectiveWire.connections)).toBe(true)

    for (const blockType of ['copper_ore', 'deepslate_copper_ore'] as const) {
      const id = blockId(blockType)
      const state = resultValue(kernel.encodeBlockState(id, {}))
      expect(state).toBe(0)
      expect(resultValue(kernel.effectiveBlockStateOf(id, state))).toStrictEqual({})
    }
  })

  it('checks encoded boundaries and returns schema-valid effective states for arbitrary inputs', () => {
    const skullId = blockId('wither_skeleton_skull')
    const maximumState = Schema.decodeUnknownSync(kernel.EncodedBlockStateSchema)(31)
    const firstReservedState = Schema.decodeUnknownSync(kernel.EncodedBlockStateSchema)(32)
    expect(resultValue(kernel.effectiveBlockStateOf(skullId, maximumState))).toMatchObject({
      powered: true,
      rotation: 15,
    })
    expectCodecFailure(kernel.effectiveBlockStateOf(skullId, firstReservedState), 'reserved-code')

    const maximumEncodedValue = Schema.decodeUnknownSync(kernel.EncodedBlockStateSchema)(0xffff_ffff)
    expectCodecFailure(kernel.effectiveBlockStateOf(skullId, maximumEncodedValue), 'reserved-code')
    expectCodecFailure(
      Reflect.apply(kernel.effectiveBlockStateOf, undefined, [skullId, 2 ** kernel.BLOCK_STATE_ENCODING_BITS]),
      'invalid-encoded-value',
    )

    fc.assert(
      fc.property(fc.anything(), fc.anything(), (blockIdValue, encodedValue) => {
        const resolved = Reflect.apply(kernel.effectiveBlockStateOf, undefined, [blockIdValue, encodedValue])
        expect(isRecord(resolved)).toBe(true)
        if (!isRecord(resolved)) return false

        if (resolved['_tag'] === 'Failure') {
          const failure = resolved['failure']
          expect(isRecord(failure)).toBe(true)
          if (!isRecord(failure)) return false
          expect(failure['_tag']).toBe('BlockStateCodecFailure')
          expect(typeof failure['reason']).toBe('string')
          if (typeof failure['reason'] === 'string') {
            expect(BLOCK_STATE_CODEC_FAILURE_REASONS.has(failure['reason'])).toBe(true)
          }
        } else {
          expect(resolved['_tag']).toBe('Success')
          expect(Result.isSuccess(
            Schema.decodeUnknownResult(kernel.EffectiveBlockStateValuesSchema)(resolved['success']),
          )).toBe(true)
        }
        return true
      }),
      { numRuns: 500 },
    )
  })

  it('accepts each numeric domain boundary and rejects the adjacent values', () => {
    const cases = [
      { block: 'kelp', property: 'age', minimum: 0, maximum: 25 },
      { block: 'wheat_crop', property: 'age', minimum: 0, maximum: 7 },
      { block: 'water', property: 'level', minimum: 0, maximum: 15 },
      { block: 'water_cauldron', property: 'level', minimum: 1, maximum: 3 },
      { block: 'repeater', property: 'delay', minimum: 1, maximum: 4 },
      { block: 'oak_leaves', property: 'distance', minimum: 1, maximum: 7 },
      { block: 'snow', property: 'layers', minimum: 1, maximum: 8 },
      { block: 'farmland', property: 'moisture', minimum: 0, maximum: 7 },
      { block: 'redstone_wire', property: 'power', minimum: 0, maximum: 15 },
      { block: 'wither_skeleton_skull', property: 'rotation', minimum: 0, maximum: 15 },
      { block: 'sapling', property: 'stage', minimum: 0, maximum: 1 },
    ] as const

    for (const { block, property, minimum, maximum } of cases) {
      const id = blockId(block)
      for (const value of [minimum, maximum]) {
        expect(Result.isSuccess(kernel.encodeBlockState(id, { [property]: value }))).toBe(true)
      }
      expectCodecFailure(kernel.encodeBlockState(id, { [property]: minimum - 1 }), 'invalid-property-value')
      expectCodecFailure(kernel.encodeBlockState(id, { [property]: maximum + 1 }), 'invalid-property-value')
    }
  })

  it('rejects properties and values that the selected block does not support', () => {
    expectCodecFailure(kernel.encodeBlockState(blockId('stone'), { age: 1 }), 'unsupported-property')
    expectCodecFailure(kernel.encodeBlockState(blockId('oak_log'), { axis: 'w' }), 'invalid-property-value')
    expectCodecFailure(kernel.encodeBlockState(blockId('redstone_wire'), { connections: { down: 'none' } }), 'unsupported-property')
    expectCodecFailure(kernel.encodeBlockState(blockId('chorus_plant'), { connections: { north: 'side' } }), 'invalid-property-value')
    expectCodecFailure(kernel.encodeBlockState(blockId('redstone_wire'), { connections: { north: true } }), 'invalid-property-value')
    expectCodecFailure(kernel.encodeBlockState(blockId('door'), { facing: 'up' }), 'invalid-property-value')
    expectCodecFailure(kernel.encodeBlockState(blockId('door_open'), { open: false }), 'unsupported-property')
    expectCodecFailure(kernel.encodeBlockState(blockId('end_portal_frame_filled'), { eye: true }), 'unsupported-property')
    expectCodecFailure(kernel.encodeBlockState(blockId('redstone_lamp_lit'), { lit: true }), 'unsupported-property')
  })

  it('round-trips the new log axes and leaf states', () => {
    for (const type of ['spruce_log', 'jungle_log', 'acacia_log'] as const) {
      const id = blockId(type)
      for (const axis of ['x', 'y', 'z'] as const) {
        const encoded = resultValue(kernel.encodeBlockState(id, { axis }))
        expect(resultValue(kernel.effectiveBlockStateOf(id, encoded))).toMatchObject({ axis })
      }
    }
    for (const type of ['spruce_leaves', 'jungle_leaves', 'acacia_leaves'] as const) {
      const id = blockId(type)
      const state = { distance: 1, persistent: true, waterlogged: true }
      const encoded = resultValue(kernel.encodeBlockState(id, state))
      expect(resultValue(kernel.effectiveBlockStateOf(id, encoded))).toMatchObject(state)
    }
  })

  it('rejects unknown ids, reserved field codes, unused high bits, and malformed integers', () => {
    const unknownBlockId = resultValue(BlockId.result(131))
    expectCodecFailure(kernel.encodeBlockState(unknownBlockId, {}), 'unknown-block-id')

    for (const invalidBlockId of [null, -1, 0.5, 0xffff + 1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expectCodecFailure(
        Reflect.apply(kernel.encodeBlockState, undefined, [invalidBlockId, {}]),
        'invalid-block-id',
      )
      expectCodecFailure(
        Reflect.apply(kernel.decodeBlockState, undefined, [invalidBlockId, 0]),
        'invalid-block-id',
      )
    }
    const maximumBlockId = resultValue(BlockId.result(0xffff))
    expectCodecFailure(kernel.encodeBlockState(maximumBlockId, {}), 'unknown-block-id')

    const wireId = blockId('redstone_wire')
    expectCodecFailure(kernel.decodeBlockState(wireId, 3), 'reserved-code')
    expectCodecFailure(kernel.decodeBlockState(wireId, 2 ** kernel.BLOCK_STATE_MAX_USED_BITS), 'reserved-code')

    for (const value of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, 2 ** 32]) {
      expectCodecFailure(kernel.decodeBlockState(wireId, value), 'invalid-encoded-value')
    }
  })

  it('rejects accessors and hostile objects without throwing', () => {
    const getterState = Object.defineProperty({}, 'power', {
      enumerable: true,
      get: () => {
        throw new Error('getter must not be invoked')
      },
    })
    const prototypeProxy = new Proxy({}, {
      getPrototypeOf: () => {
        throw new Error('prototype trap must be contained')
      },
    })
    const keysProxy = new Proxy({}, {
      ownKeys: () => {
        throw new Error('ownKeys trap must be contained')
      },
    })

    for (const input of [
      null,
      [],
      new Date(),
      getterState,
      prototypeProxy,
      keysProxy,
      { connections: null },
      { connections: [] },
      { connections: { diagonal: true } },
    ]) {
      expectCodecFailure(kernel.encodeBlockState(blockId('redstone_wire'), input))
    }
  })

  it('returns a typed failure or schema-valid output for arbitrary inputs', () => {
    const wireId = blockId('redstone_wire')
    fc.assert(
      fc.property(fc.anything(), fc.anything(), (values, encodedValue) => {
        const encoded = kernel.encodeBlockState(wireId, values)
        if (Result.isFailure(encoded)) {
          expect(encoded.failure._tag).toBe('BlockStateCodecFailure')
        } else {
          expect(Result.isSuccess(Schema.decodeUnknownResult(kernel.EncodedBlockStateSchema)(encoded.success))).toBe(true)
        }

        const decoded = kernel.decodeBlockState(wireId, encodedValue)
        if (Result.isFailure(decoded)) {
          expect(decoded.failure._tag).toBe('BlockStateCodecFailure')
        } else {
          expect(Result.isSuccess(Schema.decodeUnknownResult(kernel.BlockStateValuesSchema)(decoded.success))).toBe(true)
        }
        return true
      }),
      { numRuns: 500 },
    )
  })
})
