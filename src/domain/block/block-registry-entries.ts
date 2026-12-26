/** Explicit ordered registry assembly. Fragment boundaries follow the domain data groups. */

import { Result } from 'effect'
import type { BlockRegistryEntry } from './block-registry-types.js'
import type { BlockRegistryEntryInput } from './block-registry-entry-input.js'
import { normalizeBlockPropertyOverrides } from './block-property-validation.js'
import type { BlockPropertyOverrides } from './block-property-data.js'
import type { BlockPropertyFailure } from './block-property-validation.js'
import {
  BlockBlastResistance,
  BlockContactDamage,
  BlockExperiencePoints,
  BlockFriction,
  BlockHardness,
  BlockMovementDrag,
  LightLevel,
} from './block-property-data.js'
import { BLOCK_REGISTRY_COLLISION_SHAPES } from './block-registry-entries-collision-shapes.js'
import { BLOCK_REGISTRY_COPPER } from './block-registry-entries-copper.js'
import { BLOCK_REGISTRY_BOOKSHELF } from './block-registry-entries-bookshelf.js'
import { BLOCK_REGISTRY_REDSTONE_VARIANTS } from './block-registry-entries-redstone-variants.js'
import { BLOCK_REGISTRY_COPPER_BLOCK } from './block-registry-entries-copper-block.js'
import { BLOCK_REGISTRY_COOKING } from './block-registry-entries-cooking.js'
import { BLOCK_REGISTRY_TREES } from './block-registry-entries-trees.js'
import { BLOCK_REGISTRY_CROPS_AND_REDSTONE } from './block-registry-entries-crops-and-redstone.js'
import { BLOCK_REGISTRY_END } from './block-registry-entries-end.js'
import { BLOCK_REGISTRY_FOUNDATION } from './block-registry-entries-foundation.js'
import { BLOCK_REGISTRY_ORES_AND_BLOCKS } from './block-registry-entries-ores-and-blocks.js'
import { BLOCK_REGISTRY_PASSABLE } from './block-registry-entries-passable.js'
import { BLOCK_REGISTRY_STRUCTURES_AND_NETHER } from './block-registry-entries-structures-and-nether.js'
import { BLOCK_REGISTRY_TERRAIN } from './block-registry-entries-terrain.js'

const BLOCK_REGISTRY_INPUT: ReadonlyArray<BlockRegistryEntryInput> = [
  ...BLOCK_REGISTRY_FOUNDATION,
  ...BLOCK_REGISTRY_PASSABLE,
  ...BLOCK_REGISTRY_COLLISION_SHAPES,
  ...BLOCK_REGISTRY_TERRAIN,
  ...BLOCK_REGISTRY_ORES_AND_BLOCKS,
  ...BLOCK_REGISTRY_CROPS_AND_REDSTONE,
  ...BLOCK_REGISTRY_END,
  ...BLOCK_REGISTRY_STRUCTURES_AND_NETHER,
  ...BLOCK_REGISTRY_COPPER,
  ...BLOCK_REGISTRY_BOOKSHELF,
  ...BLOCK_REGISTRY_REDSTONE_VARIANTS,
  ...BLOCK_REGISTRY_COPPER_BLOCK,
  ...BLOCK_REGISTRY_COOKING,
  ...BLOCK_REGISTRY_TREES,
]

export const normalizeBlockRegistryEntry = (
  { id, definition }: BlockRegistryEntryInput,
): Result.Result<BlockRegistryEntry, BlockPropertyFailure> => {
  const { properties, ...definitionWithoutProperties } = definition
  if (properties === undefined) {
    return Result.succeed({ id, definition: definitionWithoutProperties })
  }
  return Result.map(normalizeBlockPropertyOverrides(properties), (normalizedProperties) => ({
    id,
    definition: { ...definitionWithoutProperties, properties: normalizedProperties },
  }))
}

// Trusted registry literals are branded at initialization; public normalization returns Result.
export const normalizeRegistryEntry = (
  { id, definition }: BlockRegistryEntryInput,
): BlockRegistryEntry => {
  const { properties, ...definitionWithoutProperties } = definition
  if (properties === undefined) return { id, definition: definitionWithoutProperties }

  const {
    lightEmission,
    hardness,
    friction,
    blastResistance,
    contactDamage,
    movementDrag,
    xpOnBreak,
    ...otherProperties
  } = properties
  const normalizedProperties: BlockPropertyOverrides = {
    ...otherProperties,
    ...(lightEmission === undefined ? {} : { lightEmission: LightLevel(lightEmission) }),
    ...(hardness === undefined ? {} : { hardness: BlockHardness(hardness) }),
    ...(friction === undefined ? {} : { friction: BlockFriction(friction) }),
    ...(blastResistance === undefined ? {} : { blastResistance: BlockBlastResistance(blastResistance) }),
    ...(contactDamage === undefined ? {} : { contactDamage: BlockContactDamage(contactDamage) }),
    ...(movementDrag === undefined ? {} : { movementDrag: BlockMovementDrag(movementDrag) }),
    ...(xpOnBreak === undefined ? {} : { xpOnBreak: BlockExperiencePoints(xpOnBreak) }),
  }
  return { id, definition: { ...definitionWithoutProperties, properties: normalizedProperties } }
}

export const BLOCK_REGISTRY: ReadonlyArray<BlockRegistryEntry> =
  BLOCK_REGISTRY_INPUT.map(normalizeRegistryEntry)
