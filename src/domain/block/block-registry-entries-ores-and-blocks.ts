/** Registry entries 50-70; the numeric order is the wire-level BlockId order. */
import { BlockId } from './block-registry-types.js'
import type { BlockRegistryEntryInput } from './block-registry-entry-input.js'
import { StackCount } from '../time/quantities.js'
import { DEFAULT_BLOCK_DROP } from './block-harvest-data.js'
import { NEEDS_WOODEN_PICKAXE, NEEDS_STONE_PICKAXE, NEEDS_IRON_PICKAXE } from './block-registry-rules.js'

export const BLOCK_REGISTRY_ORES_AND_BLOCKS: ReadonlyArray<BlockRegistryEntryInput> = [
  // ---------------------------------------------------------------------------
  // ids 50-63: ores (`blocks.config.ores.ts`, `harvestable-blocks.ts`)
  // ---------------------------------------------------------------------------
  //
  // Fourteen rows in seven stone/deepslate pairs, and the group that finally
  // makes four separate capabilities carry different information at once.
  //
  //   `harvestTool.minTier`  the reference's four-stage union ladder, extended
  //     by the kernel with Java Edition's netherite tier. Coal is
  //     wooden; iron and lapis are stone; gold, redstone, diamond and emerald
  //     are iron. Deepslate variants sit at the SAME tier as their stone twins —
  //     the ladder pairs them explicitly — so deepslate is harder (4.5 vs 3) but
  //     not gated higher. Two axes, one of which moves and one of which does not.
  //
  //   `drops.item`   `INVENTORY_DROP_OVERRIDES`. Not one ore drops itself, and
  //     iron and gold drop RAW ore rather than an ingot.
  //
  //   `xpOnBreak`    `ORE_XP_TABLE` (`blocks.config.ores.ts:29-37`). Coal 5,
  //     lapis 5, redstone 5, diamond 7, emerald 7 — and IRON AND GOLD ZERO,
  //     with the reference's reason written at :8-10: they drop raw ore and the
  //     experience is paid at the furnace. A row here that quietly gave iron ore
  //     5 would be indistinguishable from a typo and would pay the player twice.
  //
  //   `drops.count`  `BLOCK_BASE_DROP_COUNT` (:204-215) gives redstone and lapis
  //     4 and everything else 1. The reference's note explains the choice: vanilla
  //     rolls 4-5 and 4-9, and it takes the deterministic MINIMUM so that breaking
  //     a block stays replayable. Kernel needs that property even more than the
  //     reference does — `StageRegistration.run` has no source of randomness.
  //
  //   `affectedByFortune`  true on all fourteen. Vanilla 26.3 gives every ore an
  //     `apply_bonus` with `ore_drops` for fortune, iron and gold included
  //     (`data/minecraft/loot_table/blocks/iron_ore.json` at misode/mcmeta
  //     538b2b1). The reference's `FORTUNE_ORE_BLOCKS` (`block-service.config.ts:270-276`)
  //     omits iron and gold; the loot table is the authority here.
  //
  // `redstone_ore` and `deepslate_redstone_ore` also emit light: 9, from
  // `EMISSIVE_LEVEL_OVERRIDES` (`light.ts:24-35`). Nine, not fifteen — an ore
  // that glows dimly is exactly the case a boolean `emissive` could not express.
  {
    id: BlockId(50),
    definition: {
      type: 'coal_ore',
      properties: {
        blastResistance: 3,
        hardness: 3,
        friction: 0.8,
        footstepMaterial: 'stone',
        xpOnBreak: 5,
        harvestTool: NEEDS_WOODEN_PICKAXE,
        drops: { ...DEFAULT_BLOCK_DROP, item: 'coal', silkTouchItem: 'coal_ore', affectedByFortune: true },
      },
    },
  },
  {
    id: BlockId(51),
    definition: {
      type: 'iron_ore',
      properties: {
        blastResistance: 3,
        hardness: 3,
        friction: 0.8,
        footstepMaterial: 'stone',
        harvestTool: NEEDS_STONE_PICKAXE,
        drops: { ...DEFAULT_BLOCK_DROP, item: 'raw_iron', silkTouchItem: 'iron_ore', affectedByFortune: true },
      },
    },
  },
  {
    id: BlockId(52),
    definition: {
      type: 'gold_ore',
      properties: {
        blastResistance: 3,
        hardness: 3,
        friction: 0.8,
        footstepMaterial: 'stone',
        harvestTool: NEEDS_IRON_PICKAXE,
        drops: { ...DEFAULT_BLOCK_DROP, item: 'raw_gold', silkTouchItem: 'gold_ore', affectedByFortune: true },
      },
    },
  },
  {
    id: BlockId(53),
    definition: {
      type: 'diamond_ore',
      properties: {
        blastResistance: 3,
        hardness: 3,
        friction: 0.8,
        footstepMaterial: 'stone',
        xpOnBreak: 7,
        harvestTool: NEEDS_IRON_PICKAXE,
        drops: { ...DEFAULT_BLOCK_DROP, item: 'diamond', silkTouchItem: 'diamond_ore', affectedByFortune: true },
      },
    },
  },
  {
    id: BlockId(54),
    definition: {
      type: 'redstone_ore',
      properties: {
        blastResistance: 3,
        lightEmission: 9,
        hardness: 3,
        friction: 0.8,
        footstepMaterial: 'stone',
        xpOnBreak: 5,
        harvestTool: NEEDS_IRON_PICKAXE,
        drops: {
          ...DEFAULT_BLOCK_DROP,
          item: 'redstone_dust',
          silkTouchItem: 'redstone_ore',
          count: StackCount(4),
          silkTouchCount: StackCount(1),
          affectedByFortune: true,
        },
      },
    },
  },
  {
    id: BlockId(55),
    definition: {
      type: 'lapis_ore',
      properties: {
        blastResistance: 3,
        hardness: 3,
        friction: 0.8,
        footstepMaterial: 'stone',
        xpOnBreak: 5,
        harvestTool: NEEDS_STONE_PICKAXE,
        drops: {
          ...DEFAULT_BLOCK_DROP,
          item: 'lapis_lazuli',
          silkTouchItem: 'lapis_ore',
          count: StackCount(4),
          silkTouchCount: StackCount(1),
          affectedByFortune: true,
        },
      },
    },
  },
  {
    id: BlockId(56),
    definition: {
      type: 'emerald_ore',
      properties: {
        blastResistance: 3,
        hardness: 3,
        friction: 0.8,
        footstepMaterial: 'stone',
        xpOnBreak: 7,
        harvestTool: NEEDS_IRON_PICKAXE,
        drops: { ...DEFAULT_BLOCK_DROP, item: 'emerald', silkTouchItem: 'emerald_ore', affectedByFortune: true },
      },
    },
  },
  {
    id: BlockId(57),
    definition: {
      type: 'deepslate_coal_ore',
      properties: {
        blastResistance: 3,
        hardness: 4.5,
        friction: 0.8,
        footstepMaterial: 'stone',
        xpOnBreak: 5,
        harvestTool: NEEDS_WOODEN_PICKAXE,
        drops: { ...DEFAULT_BLOCK_DROP, item: 'coal', silkTouchItem: 'deepslate_coal_ore', affectedByFortune: true },
      },
    },
  },
  {
    id: BlockId(58),
    definition: {
      type: 'deepslate_iron_ore',
      properties: {
        blastResistance: 3,
        hardness: 4.5,
        friction: 0.8,
        footstepMaterial: 'stone',
        harvestTool: NEEDS_STONE_PICKAXE,
        drops: { ...DEFAULT_BLOCK_DROP, item: 'raw_iron', silkTouchItem: 'deepslate_iron_ore', affectedByFortune: true },
      },
    },
  },
  {
    id: BlockId(59),
    definition: {
      type: 'deepslate_gold_ore',
      properties: {
        blastResistance: 3,
        hardness: 4.5,
        friction: 0.8,
        footstepMaterial: 'stone',
        harvestTool: NEEDS_IRON_PICKAXE,
        drops: { ...DEFAULT_BLOCK_DROP, item: 'raw_gold', silkTouchItem: 'deepslate_gold_ore', affectedByFortune: true },
      },
    },
  },
  {
    id: BlockId(60),
    definition: {
      type: 'deepslate_diamond_ore',
      properties: {
        blastResistance: 3,
        hardness: 4.5,
        friction: 0.8,
        footstepMaterial: 'stone',
        xpOnBreak: 7,
        harvestTool: NEEDS_IRON_PICKAXE,
        drops: {
          ...DEFAULT_BLOCK_DROP,
          item: 'diamond',
          silkTouchItem: 'deepslate_diamond_ore',
          affectedByFortune: true,
        },
      },
    },
  },
  {
    id: BlockId(61),
    definition: {
      type: 'deepslate_redstone_ore',
      properties: {
        blastResistance: 3,
        lightEmission: 9,
        hardness: 4.5,
        friction: 0.8,
        footstepMaterial: 'stone',
        xpOnBreak: 5,
        harvestTool: NEEDS_IRON_PICKAXE,
        drops: {
          ...DEFAULT_BLOCK_DROP,
          item: 'redstone_dust',
          silkTouchItem: 'deepslate_redstone_ore',
          count: StackCount(4),
          silkTouchCount: StackCount(1),
          affectedByFortune: true,
        },
      },
    },
  },
  {
    id: BlockId(62),
    definition: {
      type: 'deepslate_lapis_ore',
      properties: {
        blastResistance: 3,
        hardness: 4.5,
        friction: 0.8,
        footstepMaterial: 'stone',
        xpOnBreak: 5,
        harvestTool: NEEDS_STONE_PICKAXE,
        drops: {
          ...DEFAULT_BLOCK_DROP,
          item: 'lapis_lazuli',
          silkTouchItem: 'deepslate_lapis_ore',
          count: StackCount(4),
          silkTouchCount: StackCount(1),
          affectedByFortune: true,
        },
      },
    },
  },
  {
    id: BlockId(63),
    definition: {
      type: 'deepslate_emerald_ore',
      properties: {
        blastResistance: 3,
        hardness: 4.5,
        friction: 0.8,
        footstepMaterial: 'stone',
        xpOnBreak: 7,
        harvestTool: NEEDS_IRON_PICKAXE,
        drops: {
          ...DEFAULT_BLOCK_DROP,
          item: 'emerald',
          silkTouchItem: 'deepslate_emerald_ore',
          affectedByFortune: true,
        },
      },
    },
  },

  // ---------------------------------------------------------------------------
  // ids 64-70: the mineral blocks (`blocks.config.ores.ts`)
  // ---------------------------------------------------------------------------
  //
  // Storage blocks. Their pickaxe tiers are vanilla's, not the reference's:
  // `harvestable-blocks.ts` lists none of the seven.
  //
  // `redstone_block` emits light 15 (`EMISSIVE_LEVEL_OVERRIDES`, `light.ts:27`),
  // which makes it the third distinct emission level in the roster after
  // `torch` 14 and `redstone_ore` 9.
  {
    id: BlockId(64),
    definition: {
      type: 'coal_block',
      capabilities: { flammable: true },
      properties: { blastResistance: 6, hardness: 5, friction: 0.8, footstepMaterial: 'stone', harvestTool: NEEDS_WOODEN_PICKAXE },
    },
  },
  {
    id: BlockId(65),
    definition: { type: 'iron_block', properties: { blastResistance: 6, hardness: 5, friction: 0.8, footstepMaterial: 'stone', harvestTool: NEEDS_STONE_PICKAXE } },
  },
  {
    id: BlockId(66),
    definition: { type: 'gold_block', properties: { blastResistance: 6, hardness: 3, friction: 0.8, footstepMaterial: 'stone', harvestTool: NEEDS_IRON_PICKAXE } },
  },
  {
    id: BlockId(67),
    definition: { type: 'diamond_block', properties: { blastResistance: 6, hardness: 5, friction: 0.8, footstepMaterial: 'stone', harvestTool: NEEDS_IRON_PICKAXE } },
  },
  {
    id: BlockId(68),
    definition: {
      type: 'redstone_block',
      properties: { blastResistance: 6, lightEmission: 15, hardness: 5, friction: 0.8, footstepMaterial: 'stone', harvestTool: NEEDS_WOODEN_PICKAXE },
    },
  },
  {
    id: BlockId(69),
    definition: { type: 'lapis_block', properties: { blastResistance: 3, hardness: 3, friction: 0.8, footstepMaterial: 'stone', harvestTool: NEEDS_STONE_PICKAXE } },
  },
  {
    id: BlockId(70),
    definition: { type: 'emerald_block', properties: { blastResistance: 6, hardness: 5, friction: 0.8, footstepMaterial: 'stone', harvestTool: NEEDS_IRON_PICKAXE } },
  },
]
