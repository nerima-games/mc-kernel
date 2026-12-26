/** Stable block ID allocation contracts independent of runtime lookup behaviour. */
import { Effect, Option } from 'effect'
import { describe, expect, expectTypeOf, it } from 'vitest'

import {
  AIR_BLOCK_ID,
  BLOCK_IDS,
  BLOCK_ID_MAX,
  BLOCK_REGISTRY,
  BlockId,
  UNREGISTERED_BLOCK_TYPES,
  blockIdOf as blockIdOfOption,
  blockTypeOfId as blockTypeOfIdResult,
  isEmpty,
  isKnownBlockId as isKnownBlockIdResult,
  resolvedBlockOfId as resolvedBlockOfIdResult
} from '../src/domain/block/block-registry'
import { normalizeBlockRegistryEntry } from '../src/domain/block/block-registry-entries'
import { BLOCK_TYPES, type BlockType } from '../src/domain/block/block-type'
import { optionValue, resultFailure, resultValue } from './block-result-helpers'

const number = Number
const blockIdOf = (type: BlockType) => optionValue(blockIdOfOption(type))
const blockTypeOfId = (id: number) => resultValue(blockTypeOfIdResult(resultValue(BlockId.result(id))))
const isKnownBlockId = (id: number) => resultValue(isKnownBlockIdResult(resultValue(BlockId.result(id))))
const resolvedBlockOfId = (id: number) => resultValue(resolvedBlockOfIdResult(resultValue(BlockId.result(id))))

describe('id assignment is permanent', () => {
  it('omits optional properties when normalizing propertyless registry input', () => {
    const input = { id: AIR_BLOCK_ID, definition: { type: 'air' as const } }

    expect(resultValue(normalizeBlockRegistryEntry(input))).toEqual(input)
  })

  /**
   * The literal table. Changing a number here is changing a save format, and
   * the diff on this array is what makes that visible in review.
   */
  const PINNED_IDS: ReadonlyArray<readonly [BlockType, number]> = [
    ['air', number('0')],
    ['bedrock', number('1')],
    ['stone', number('2')],
    ['dirt', number('3')],
    ['grass_block', number('4')],
    ['sand', number('5')],
    ['water', number('6')],
    ['snow', number('7')],
    ['gravel', number('8')],
    ['oak_log', number('9')],
    ['oak_leaves', number('10')],
    ['lava', number('11')],
    ['oak_planks', number('12')],
    ['glass', number('13')],
    ['torch', number('14')],
    ['glowstone', number('15')],
    ['piston', number('16')],
    // Appended when `drops` gained real data: `stone` yields cobblestone, and
    // An item you cannot place back is not a drop anyone can use.
    ['cobblestone', number('17')],
    // Appended together: the rest of the reference's `PASSABLE_BLOCK_IDS`
    // (`block-collision-predicates.ts:22-42`). Appended and not inserted — ids
    // 0-17 were already spent, and an id is a wire format.
    ['ladder', number('18')],
    ['cobweb', number('19')],
    ['sapling', number('20')],
    ['dandelion', number('21')],
    ['poppy', number('22')],
    ['brown_mushroom', number('23')],
    ['red_mushroom', number('24')],
    ['tall_grass', number('25')],
    ['fern', number('26')],
    ['sugar_cane', number('27')],
    ['lily_pad', number('28')],
    ['kelp', number('29')],
    ['seagrass', number('30')],
    ['rail', number('31')],
    ['powered_rail', number('32')],
    // The three non-`full` collision shapes.
    ['cactus', number('33')],
    ['pressure_plate', number('34')],
    ['stone_slab', number('35')],

    // Ids 36-119: the remaining 84, appended in ONE change so that the four-week
    // API-lock window restarts once rather than seven times (`./block-type`
    // Explains the trade). Grouped by the reference file the properties came
    // From, in `BLOCK_REGISTRY` order.
    ['granite', number('36')],
    ['diorite', number('37')],
    ['andesite', number('38')],
    ['deepslate', number('39')],
    ['obsidian', number('40')],
    ['smooth_basalt', number('41')],
    ['calcite', number('42')],
    ['amethyst_block', number('43')],
    ['amethyst_cluster', number('44')],
    ['sandstone', number('45')],
    ['prismarine', number('46')],
    ['soul_sand', number('47')],
    ['ice', number('48')],
    ['farmland', number('49')],
    ['coal_ore', number('50')],
    ['iron_ore', number('51')],
    ['gold_ore', number('52')],
    ['diamond_ore', number('53')],
    ['redstone_ore', number('54')],
    ['lapis_ore', number('55')],
    ['emerald_ore', number('56')],
    ['deepslate_coal_ore', number('57')],
    ['deepslate_iron_ore', number('58')],
    ['deepslate_gold_ore', number('59')],
    ['deepslate_diamond_ore', number('60')],
    ['deepslate_redstone_ore', number('61')],
    ['deepslate_lapis_ore', number('62')],
    ['deepslate_emerald_ore', number('63')],
    ['coal_block', number('64')],
    ['iron_block', number('65')],
    ['gold_block', number('66')],
    ['diamond_block', number('67')],
    ['redstone_block', number('68')],
    ['lapis_block', number('69')],
    ['emerald_block', number('70')],
    ['wheat_crop', number('71')],
    ['potato_crop', number('72')],
    ['nether_wart_crop', number('73')],
    ['redstone_wire', number('74')],
    ['redstone_torch', number('75')],
    ['lever', number('76')],
    ['stone_button', number('77')],
    ['repeater', number('78')],
    ['redstone_lamp', number('79')],
    ['redstone_lamp_lit', number('80')],
    ['observer', number('81')],
    ['comparator', number('82')],
    ['dispenser', number('83')],
    ['hopper', number('84')],
    ['piston_head', number('85')],
    ['end_stone', number('86')],
    ['end_portal_frame', number('87')],
    ['end_portal_frame_filled', number('88')],
    ['end_portal', number('89')],
    ['chorus_flower', number('90')],
    ['chorus_plant', number('91')],
    ['dragon_egg', number('92')],
    ['end_crystal', number('93')],
    ['end_gateway', number('94')],
    ['end_rod', number('95')],
    ['end_stone_bricks', number('96')],
    ['ender_chest', number('97')],
    ['purpur_block', number('98')],
    ['purpur_pillar', number('99')],
    ['purpur_slab', number('100')],
    ['purpur_stairs', number('101')],
    ['shulker_box', number('102')],
    ['crafting_table', number('103')],
    ['furnace', number('104')],
    ['chest', number('105')],
    ['door', number('106')],
    ['door_open', number('107')],
    ['oak_stairs', number('108')],
    ['anvil', number('109')],
    ['cauldron', number('110')],
    ['water_cauldron', number('111')],
    ['bed', number('112')],
    ['enchanting_table', number('113')],
    ['brewing_stand', number('114')],
    ['tnt', number('115')],
    ['nether_brick', number('116')],
    ['netherrack', number('117')],
    ['nether_portal', number('118')],
    ['fire', number('119')],
    ['soul_soil', number('120')],
    ['wither_skeleton_skull', number('121')],
    ['dropper', number('122')],
    ['copper_ore', number('123')],
    ['deepslate_copper_ore', number('124')],
    ['bookshelf', number('125')],
    ['sticky_piston', number('126')],
    ['redstone_wall_torch', number('127')],
    ['copper_block', number('128')],
    ['smoker', number('129')],
    ['blast_furnace', number('130')],
    ['spruce_log', number('131')],
    ['spruce_leaves', number('132')],
    ['jungle_log', number('133')],
    ['jungle_leaves', number('134')],
    ['acacia_log', number('135')],
    ['acacia_leaves', number('136')],
  ]

  it('assigns exactly the pinned ids', () =>
    Effect.runPromise(Effect.sync(() => {
      for (const [type, id] of PINNED_IDS) {
        expect(blockIdOf(type)).toBe(id)
        expect(blockTypeOfId(BlockId(id))).toBe(type)
      }
      expect(Option.isNone(Reflect.apply(blockIdOfOption, undefined, ['not_a_block']))).toBe(true)
    })),
  )

  it('pins EVERY row, so a new block cannot enter the wire format unpinned', () =>
    Effect.runPromise(Effect.sync(() => {
      // Without this, `PINNED_IDS` protects only the rows somebody remembered
      // To add to it, and the id of a block added later is pinned by nothing —
      // Which is the same as not being pinned at all, discovered later.
      const pinned = PINNED_IDS.map(([type]) => type)
      const registered = BLOCK_REGISTRY.map((entry) => entry.definition.type)

      expect(new Set(pinned).size).toBe(pinned.length)
      expect([...pinned].sort()).toStrictEqual([...registered].sort())
    })),
  )

  it('agrees with mc-worldgen and mc-meshing on ids 0-10', () =>
    Effect.runPromise(Effect.sync(() => {
      // Transcribed from mc-worldgen/domain/biome.ts's `BLOCK` constant. Those
      // Repositories' golden fixtures are byte arrays containing these numbers.
      const worldgenBlock = {
        AIR: number('0'),
        BEDROCK: number('1'),
        DIRT: number('3'),
        GRASS: number('4'),
        GRAVEL: number('8'),
        LEAVES: number('10'),
        LOG: number('9'),
        SAND: number('5'),
        SNOW: number('7'),
        STONE: number('2'),
        WATER: number('6'),
      } as const

      for (const [type, expectedId] of [
        ['air', worldgenBlock.AIR],
        ['bedrock', worldgenBlock.BEDROCK],
        ['stone', worldgenBlock.STONE],
        ['dirt', worldgenBlock.DIRT],
        ['grass_block', worldgenBlock.GRASS],
        ['sand', worldgenBlock.SAND],
        ['water', worldgenBlock.WATER],
        ['snow', worldgenBlock.SNOW],
        ['gravel', worldgenBlock.GRAVEL],
        ['oak_log', worldgenBlock.LOG],
        ['oak_leaves', worldgenBlock.LEAVES],
      ] as const) {
        expect(blockIdOf(type)).toBe(expectedId)
      }
    })),
  )

  it('is a bijection: no duplicate id, no duplicate type', () =>
    Effect.runPromise(Effect.sync(() => {
      expect(new Set(BLOCK_IDS).size).toBe(BLOCK_REGISTRY.length)
      expect(new Set(BLOCK_REGISTRY.map((entry) => entry.definition.type)).size).toBe(BLOCK_REGISTRY.length)
    })),
  )

  it('covers the whole BlockType vocabulary, so roster and table cannot drift', () =>
    Effect.runPromise(Effect.sync(() => {
      expect(UNREGISTERED_BLOCK_TYPES).toStrictEqual([])
      for (const type of BLOCK_TYPES) {
        expect(blockTypeOfId(blockIdOf(type))).toBe(type)
      }
    })),
  )

  it('a BlockId only proves the id fits the 16-bit chunk field, not that a row claims it', () =>
    Effect.runPromise(Effect.sync(() => {
      // `BlockId` validates against the chunk-buffer range (0-65535,
      // `block-registry-types.ts`), not against the registry (0-128 today).
      // A registered id resolves normally:
      const registered = BlockId(2)
      expect(blockTypeOfId(registered)).toBe('stone')
      expect(resolvedBlockOfId(registered)?.type).toBe('stone')

      // ...but a `BlockId` in the unclaimed remainder is real and
      // constructible, and honestly returns `undefined` rather than lying via
      // a non-optional overload keyed only on the branded type.
      for (const unregistered of [BlockId(137), BlockId(BLOCK_ID_MAX)]) {
        expect(blockTypeOfId(unregistered)).toBeUndefined()
        expect(resolvedBlockOfId(unregistered)).toBeUndefined()
        expect(isKnownBlockId(unregistered)).toBe(false)
      }
    })),
  )

  it('air is zero, because a zero-filled buffer must already be a valid chunk', () =>
    Effect.runPromise(Effect.sync(() => {
      expect(AIR_BLOCK_ID).toBe(number('0'))
      expectTypeOf(isEmpty).toEqualTypeOf<(id: BlockId) => boolean>()
      expect(isEmpty(AIR_BLOCK_ID)).toBe(true)
      for (const nonAir of [number('1'), BLOCK_ID_MAX]) {
        expect(isEmpty(BlockId(nonAir))).toBe(false)
      }
      for (const invalid of [number('-1'), number('1.5'), Number.NaN]) {
        expect(Reflect.apply(isEmpty, undefined, [invalid])).toBe(false)
      }
      const fresh = new Uint8Array(number('8'))
      for (const byte of fresh) {
        expect(blockTypeOfId(BlockId(byte))).toBe('air')
      }
    })),
  )

  it('rejects ids the chunk buffer cannot hold', () =>
    Effect.runPromise(Effect.sync(() => {
      const blockId = BlockId
      expect(resultFailure(blockId.result(number('-1'))).message).toMatch(/integer in \[0, 65535\]/)
      expect(resultFailure(blockId.result(BLOCK_ID_MAX + number('1'))).message).toMatch(/integer in \[0, 65535\]/)
      expect(resultFailure(blockId.result(number('1.5'))).message).toMatch(/integer in \[0, 65535\]/)
      expect(blockId(BLOCK_ID_MAX)).toBe(BLOCK_ID_MAX)
    })),
  )
})
