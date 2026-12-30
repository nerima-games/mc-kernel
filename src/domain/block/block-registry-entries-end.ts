/** Registry entries 86-102; the numeric order is the wire-level BlockId order. */
import { BlockId } from './block-registry-types.js'
import type { BlockRegistryEntryInput } from './block-registry-entry-input.js'
import { DROPS_NOTHING, FASTER_WITH_PICKAXE, FASTER_WITH_AXE, NEEDS_WOODEN_PICKAXE } from './block-registry-rules.js'
import { UNBREAKABLE_HARDNESS } from './block-property-data.js'

export const BLOCK_REGISTRY_END: ReadonlyArray<BlockRegistryEntryInput> = [
  // ---------------------------------------------------------------------------
  // ids 86-102: The End (`blocks.config.end.ts`)
  // ---------------------------------------------------------------------------
  //
  // `hardness` for every row here, as for every other group, is the vanilla
  // destroy time taken from the fixture that `pnpm generate:block-hardness`
  // writes. `end_portal_frame`, its filled variant, `end_portal` and
  // `end_gateway` are unbreakable (`UNBREAKABLE_HARDNESS`).
  //
  // `purpur_slab` is the second member of `SLAB_BLOCK_IDS`
  // (`block-collision-predicates.ts:56-59`). `collisionShape: 'slab'` now has
  // the complete two-member set behind it that the reference has.
  //
  // Ten of the seventeen are in `NON_SUFFOCATING_BLOCKS` and seven of those are
  // also in `NON_SPAWN_SURFACE_BLOCK_IDS`, but the two sets are NOT nested here:
  // `dragon_egg`, `ender_chest`, `purpur_slab`, `purpur_stairs` and `shulker_box`
  // are non-suffocating and ARE valid spawn surfaces. Another five rows where
  // collapsing the two flags into one would change behaviour.
  { id: BlockId(86), definition: { type: 'end_stone', properties: { blastResistance: 9, hardness: 3, footstepMaterial: 'stone', harvestTool: NEEDS_WOODEN_PICKAXE } } },
  {
    id: BlockId(87),
    definition: {
      type: 'end_portal_frame',
      capabilities: { suffocates: false },
      properties: { lightEmission: 1, hardness: UNBREAKABLE_HARDNESS, blastResistance: 3600000, footstepMaterial: 'stone' },
    },
  },
  {
    id: BlockId(88),
    definition: {
      type: 'end_portal_frame_filled',
      capabilities: { suffocates: false },
      properties: { lightEmission: 3, hardness: UNBREAKABLE_HARDNESS, blastResistance: 3600000, footstepMaterial: 'stone' },
    },
  },
  {
    id: BlockId(89),
    definition: {
      type: 'end_portal',
      capabilities: { suffocates: false, validSpawnSurface: false },
      properties: {
        opacity: 'transparentSolid',
        collisionShape: 'none',
        lightEmission: 15,
        hardness: UNBREAKABLE_HARDNESS,
        blastResistance: 3600000,
        friction: 0,
        // See `nether_portal`: world state, never carried, and the "nothing" is
        // written down rather than arrived at by having no item form.
        drops: DROPS_NOTHING,
      },
    },
  },
  {
    id: BlockId(90),
    definition: {
      type: 'chorus_flower',
      capabilities: { brokenByWaterFlow: true, suffocates: false, validSpawnSurface: false },
      properties: { blastResistance: 0.4, opacity: 'transparentSolid', hardness: 0.4, friction: 0, footstepMaterial: 'grass', harvestTool: FASTER_WITH_AXE },
    },
  },
  {
    id: BlockId(91),
    definition: {
      type: 'chorus_plant',
      capabilities: { brokenByWaterFlow: true, suffocates: false, validSpawnSurface: false },
      properties: { blastResistance: 0.4, opacity: 'transparentSolid', hardness: 0.4, friction: 0, footstepMaterial: 'grass', harvestTool: FASTER_WITH_AXE },
    },
  },
  {
    id: BlockId(92),
    definition: {
      type: 'dragon_egg',
      capabilities: { suffocates: false },
      properties: { blastResistance: 9, opacity: 'transparentSolid', hardness: 3, footstepMaterial: 'stone' },
    },
  },
  {
    id: BlockId(93),
    definition: {
      type: 'end_crystal',
      capabilities: { suffocates: false, validSpawnSurface: false },
      properties: { opacity: 'transparentSolid', hardness: 0, friction: 0 },
    },
  },
  {
    id: BlockId(94),
    definition: {
      type: 'end_gateway',
      capabilities: { suffocates: false, validSpawnSurface: false },
      properties: { opacity: 'transparentSolid', collisionShape: 'none', lightEmission: 15, hardness: UNBREAKABLE_HARDNESS, blastResistance: 3600000, friction: 0, drops: DROPS_NOTHING },
    },
  },
  {
    id: BlockId(95),
    definition: {
      type: 'end_rod',
      capabilities: { brokenByWaterFlow: true, suffocates: false, validSpawnSurface: false },
      properties: { opacity: 'transparentSolid', lightEmission: 15, hardness: 0, friction: 0 },
    },
  },
  { id: BlockId(96), definition: { type: 'end_stone_bricks', properties: { blastResistance: 9, hardness: 3, footstepMaterial: 'stone', harvestTool: NEEDS_WOODEN_PICKAXE } } },
  {
    id: BlockId(97),
    definition: {
      type: 'ender_chest',
      capabilities: { suffocates: false },
      properties: { lightEmission: 15, hardness: 22.5, blastResistance: 600, footstepMaterial: 'stone', harvestTool: FASTER_WITH_PICKAXE },
    },
  },
  { id: BlockId(98), definition: { type: 'purpur_block', properties: { blastResistance: 6, hardness: 1.5, footstepMaterial: 'stone', harvestTool: NEEDS_WOODEN_PICKAXE } } },
  { id: BlockId(99), definition: { type: 'purpur_pillar', properties: { blastResistance: 6, hardness: 1.5, footstepMaterial: 'stone', harvestTool: NEEDS_WOODEN_PICKAXE } } },
  {
    id: BlockId(100),
    definition: {
      type: 'purpur_slab',
      capabilities: { suffocates: false },
      properties: { blastResistance: 6, opacity: 'transparentSolid', collisionShape: 'slab', hardness: 2, footstepMaterial: 'stone', harvestTool: NEEDS_WOODEN_PICKAXE },
    },
  },
  {
    id: BlockId(101),
    definition: {
      type: 'purpur_stairs',
      capabilities: { suffocates: false },
      properties: { blastResistance: 6, opacity: 'transparentSolid', hardness: 1.5, footstepMaterial: 'stone', harvestTool: NEEDS_WOODEN_PICKAXE },
    },
  },
  {
    id: BlockId(102),
    definition: {
      type: 'shulker_box',
      capabilities: { suffocates: false },
      properties: { blastResistance: 2, hardness: 2, footstepMaterial: 'stone', harvestTool: FASTER_WITH_PICKAXE },
    },
  },
]
