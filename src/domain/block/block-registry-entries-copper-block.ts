/** Registry entry for the copper block, appended after the existing block ids. */
import { BlockId } from './block-registry-types.js'
import type { BlockRegistryEntryInput } from './block-registry-entry-input.js'
import { NEEDS_STONE_PICKAXE } from './block-registry-rules.js'

export const BLOCK_REGISTRY_COPPER_BLOCK: ReadonlyArray<BlockRegistryEntryInput> = [
  {
    id: BlockId(128),
    definition: {
      type: 'copper_block',
      properties: {
        blastResistance: 6,
        hardness: 3,
        friction: 0.8,
        footstepMaterial: 'stone',
        harvestTool: NEEDS_STONE_PICKAXE,
      },
    },
  },
]
