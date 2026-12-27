import { BlockId } from './block-registry-types.js'
import type { BlockRegistryEntryInput } from './block-registry-entry-input.js'
import { DROPS_NOTHING, FASTER_WITH_AXE, FASTER_WITH_SHEARS } from './block-registry-rules.js'

export const BLOCK_REGISTRY_TREES: ReadonlyArray<BlockRegistryEntryInput> = [
  { id: BlockId(131), definition: { type: 'spruce_log', capabilities: { flammable: true, validSpawnSurface: false }, properties: { blastResistance: 2, hardness: 2, harvestTool: FASTER_WITH_AXE, footstepMaterial: 'wood' } } },
  { id: BlockId(132), definition: { type: 'spruce_leaves', capabilities: { flammable: true, suffocates: false, validSpawnSurface: false }, properties: { blastResistance: 0.2, opacity: 'transparentSolid', hardness: 0.2, footstepMaterial: 'wood', harvestTool: FASTER_WITH_SHEARS, drops: DROPS_NOTHING } } },
  { id: BlockId(133), definition: { type: 'jungle_log', capabilities: { flammable: true, validSpawnSurface: false }, properties: { blastResistance: 2, hardness: 2, harvestTool: FASTER_WITH_AXE, footstepMaterial: 'wood' } } },
  { id: BlockId(134), definition: { type: 'jungle_leaves', capabilities: { flammable: true, suffocates: false, validSpawnSurface: false }, properties: { blastResistance: 0.2, opacity: 'transparentSolid', hardness: 0.2, footstepMaterial: 'wood', harvestTool: FASTER_WITH_SHEARS, drops: DROPS_NOTHING } } },
  { id: BlockId(135), definition: { type: 'acacia_log', capabilities: { flammable: true, validSpawnSurface: false }, properties: { blastResistance: 2, hardness: 2, harvestTool: FASTER_WITH_AXE, footstepMaterial: 'wood' } } },
  { id: BlockId(136), definition: { type: 'acacia_leaves', capabilities: { flammable: true, suffocates: false, validSpawnSurface: false }, properties: { blastResistance: 0.2, opacity: 'transparentSolid', hardness: 0.2, footstepMaterial: 'wood', harvestTool: FASTER_WITH_SHEARS, drops: DROPS_NOTHING } } },
]
