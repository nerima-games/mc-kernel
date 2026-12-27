import { BlockId } from './block-registry-types.js'
import type { BlockRegistryEntryInput } from './block-registry-entry-input.js'
import { NEEDS_WOODEN_PICKAXE } from './block-registry-rules.js'

export const BLOCK_REGISTRY_COOKING: ReadonlyArray<BlockRegistryEntryInput> = [
  { id: BlockId(129), definition: { type: 'smoker', properties: { blastResistance: 3.5, hardness: 3.5, friction: 0.8, footstepMaterial: 'stone', harvestTool: NEEDS_WOODEN_PICKAXE } } },
  { id: BlockId(130), definition: { type: 'blast_furnace', properties: { blastResistance: 3.5, hardness: 3.5, friction: 0.8, footstepMaterial: 'stone', harvestTool: NEEDS_WOODEN_PICKAXE } } },
]
