import * as kernel from "../src/index";
import * as blockDomainModule from "../src/domain/block/index";
import * as blockRegistry from "../src/domain/block/block-registry";
import { BLOCK_TYPES, isBlockType } from "../src/domain/block/block-type";
import { BLOCK_PROPERTY_DEFAULTS } from "../src/domain/block/block-properties";
import * as brewingModule from "../src/domain/recipe/brewing-data";
import * as dataPackRegistryModule from "../src/domain/world/data-pack-registry";
import * as dimensionModule from "../src/domain/world/dimension";
import * as entityModule from "../src/domain/entity/entity";
import * as sulfurCubeModule from "../src/domain/entity/sulfur-cube";
import * as sulfurCubeRegistryModule from "../src/domain/entity/sulfur-cube-registry";
import * as enchantmentModule from "../src/domain/item/enchantment";
import * as fluidModule from "../src/domain/block/fluid";
import * as foodModule from "../src/domain/item/food-data";
import * as consumableModule from "../src/domain/item/consumable";
import * as useCooldownModule from "../src/domain/item/use-cooldown";
import * as equipmentModule from "../src/domain/item/equipment-data";
import * as frameTimingModule from "../src/domain/time/frame-timing";
import * as vehicleModule from "../src/domain/entity/vehicle";
import * as weatherModule from "../src/domain/world/weather";
import * as identifiersModule from "../src/domain/text/identifiers";
import * as jsonValueModule from "../src/domain/text/json-value";
import { ITEM_REGISTRY, itemIdOf } from "../src/domain/item/item-registry";
import { ITEM_TYPES, type ItemType, isItemType } from "../src/domain/item/item-type";
import * as itemComponentsModule from "../src/domain/item/item-components";
import * as itemComponentPatchModule from "../src/domain/item/item-component-patch";
import * as itemComponentValuesModule from "../src/domain/item/item-component-values";
import * as textComponentModule from "../src/domain/text/text-component";
import * as itemAttributeModifiersModule from "../src/domain/item/item-attribute-modifiers";
import * as itemCombatModule from "../src/domain/item/item-combat";
import * as itemDefenseModule from "../src/domain/item/item-defense";
import * as itemEnchantmentsModule from "../src/domain/item/item-enchantments";
import * as itemStackModule from "../src/domain/item/item-stack";
import * as toolComponentModule from "../src/domain/item/tool-component";
import * as weaponModule from "../src/domain/item/weapon";
import * as quantitiesModule from "../src/domain/time/quantities";
import * as recipeModule from "../src/domain/recipe/recipe";
import * as recipeJsonModule from "../src/domain/recipe/recipe-json";
import * as recipeRegistryModule from "../src/domain/recipe/recipe-registry";
import * as explosionModule from "../src/domain/entity/explosion";
import * as portalModule from "../src/domain/entity/portal";
import * as smeltingModule from "../src/domain/recipe/smelting-data";
import * as redstoneModule from "../src/domain/block/redstone-data";
import * as biomeModule from "../src/domain/world/biome";
import * as blockEntityModule from "../src/domain/block/_block-entity";
import * as damageTypeModule from "../src/domain/entity/damage-type";
import * as gameModeModule from "../src/domain/text/game-mode";
import * as entityTypeModule from "../src/domain/entity/entity-type";
import * as heightmapModule from "../src/domain/world/heightmap";
import * as lightModule from "../src/domain/block/light";
import * as randomSourceModule from "../src/domain/world/random-source";
import * as statusEffectModule from "../src/domain/entity/status-effect";
import * as tagMembershipModule from "../src/domain/world/tag-membership";
import { describe, expect, expectTypeOf, it } from "vitest";
import { Effect, Result } from "effect";
import { optionValue, resultValue } from './block-result-helpers.js'

const ORIGIN_AXIS = 0;
const FIRST_BLOCK_TYPE_INDEX = 0;
const ENCHANTED_BOOK_ID = 136;
const BOOK_ID = 203;
const SINGLE_ITEM_STACK = 1;
const BUCKET_ID = 137;
const BUCKET_MAX_STACK = 16;
const FISHING_ROD_ID = 142;
const SADDLE_ID = 151;
const STANDARD_ITEM_STACK = 64;
const PUBLIC_ITEM_TYPES = [
  "bow",
  "arrow",
  "bone_meal",
  "lily_pad",
  "potion_of_regeneration",
  "enchanted_book",
  "book",
  "fishing_rod",
  "cod",
  "shears",
  "wool",
  "gold_ingot",
  "netherite_upgrade_smithing_template",
  "diamond_helmet",
  "netherite_helmet",
  "glistering_melon_slice",
  "copper_ore",
  "deepslate_copper_ore",
  "raw_copper",
  "copper_ingot",
] as const;

/**
 * The shape shared by every "this item's barrel-exported metadata is what it
 * should be" assertion below: known, stackable by the pinned amount, and not
 * placeable. `id` is only checked where the test is pinning a stable numeric
 * item id rather than merely a stack-size class.
 */
const expectCanonicalItem = (
  item: ItemType,
  { id, maxStack }: { readonly id?: number; readonly maxStack: number },
) => {
  expect(kernel.isItemType(item), item).toBe(true);
  if (id !== undefined) {
    expect(kernel.itemIdOf(item), item).toBe(id);
  }
  expect(kernel.maxStackCountOfItem(item), item).toBe(maxStack);
  expect(kernel.isPlaceableItem(item), item).toBe(false);
};

describe("BlockType", () => {
  it("narrows a string that names a known block", () =>
    Effect.runPromise(
      Effect.sync(() => {
        expect(isBlockType("stone")).toBe(true);
        expect(isBlockType("air")).toBe(true);
        expect(isBlockType(BLOCK_TYPES[FIRST_BLOCK_TYPE_INDEX])).toBe(true);
      }),
    ));

  it("rejects a string that does not, so save files and network frames cannot smuggle one in", () =>
    Effect.runPromise(
      Effect.sync(() => {
        expect(isBlockType("unobtainium")).toBe(false);
        expect(isBlockType("")).toBe(false);
        expect(isBlockType("Stone")).toBe(false);
      }),
    ));

  it("accepts every block in the provisional roster", () =>
    Effect.runPromise(
      Effect.sync(() => {
        for (const blockType of BLOCK_TYPES) {
          expect(isBlockType(blockType)).toBe(true);
        }
        expect(new Set(BLOCK_TYPES).size).toBe(BLOCK_TYPES.length);
      }),
    ));
});

describe("public API surface", () => {
  it("pins the exact runtime exports from the block barrel", () =>
    Effect.runPromise(
      Effect.sync(() => {
        expect(Object.keys(blockDomainModule).sort()).toEqual([
          "AIR_BLOCK_ID",
          "AUDITED_CAPABILITY_NAMES",
          "BARE_HANDED",
          "BARREL_SLOT_COUNT",
          "BLOCK_CAPABILITY_DEFAULTS",
          "BLOCK_CAPABILITY_FLAGS",
          "BLOCK_IDS",
          "BLOCK_ID_MAX",
          "BLOCK_OPACITIES",
          "BLOCK_PROPERTY_DEFAULTS",
          "BLOCK_PROPERTY_NAMES",
          "BLOCK_REGISTRY",
          "BLOCK_STATE_CODEC_VERSION",
          "BLOCK_STATE_ENCODING_BITS",
          "BLOCK_STATE_MAX_USED_BITS",
          "BLOCK_STATE_TYPES",
          "BLOCK_TYPES",
          "BYTES_PER_ELEMENT",
          "BlockBlastResistance",
          "BlockContactDamage",
          "BlockEnchantingPowerSchema",
          "BlockExperiencePoints",
          "BlockFriction",
          "BlockHardness",
          "BlockId",
          "BlockMovementDrag",
          "BlockState",
          "BlockStateAgeSchema",
          "BlockStateAxisSchema",
          "BlockStateByteOffset",
          "BlockStateConnectionValueSchema",
          "BlockStateConnectionsSchema",
          "BlockStateDelaySchema",
          "BlockStateDirectionSchema",
          "BlockStateDistanceSchema",
          "BlockStateFaceSchema",
          "BlockStateFacingSchema",
          "BlockStateHalfSchema",
          "BlockStateHingeSchema",
          "BlockStateIndex",
          "BlockStateIntegerSchema",
          "BlockStateLayersSchema",
          "BlockStateLength",
          "BlockStateLevelSchema",
          "BlockStateModeSchema",
          "BlockStateMoistureSchema",
          "BlockStatePartSchema",
          "BlockStatePowerSchema",
          "BlockStateRotationSchema",
          "BlockStateShapeSchema",
          "BlockStateStageSchema",
          "BlockStateTypeSchema",
          "BlockStateValuesSchema",
          "CHEST_SLOT_COUNT",
          "COLLISION_SHAPES",
          "ContainerSlotCount",
          "DEFAULT_BLOCK_DROP",
          "DEFAULT_HARVEST_TOOL",
          "DISPENSER_SLOT_COUNT",
          "DOWNSTREAM_CAPABILITIES",
          "DROPPER_SLOT_COUNT",
          "EffectiveBlockStateValuesSchema",
          "EncodedBlockStateSchema",
          "FLOWING_FLUID_LEVEL",
          "FLUID_BLOCK_IDS",
          "FLUID_KINDS",
          "FLUID_LEVEL_MAX",
          "FLUID_LEVEL_MIN",
          "FLUID_LEVEL_STEP",
          "FLUID_MIX_BLOCK_IDS",
          "FOOTSTEP_MATERIALS",
          "HARVEST_TIERS",
          "HARVEST_TOOL_CATEGORIES",
          "HOPPER_SLOT_COUNT",
          "LARGE_CHEST_SLOT_COUNT",
          "LIGHT_LEVEL_MAX",
          "LIGHT_LEVEL_MIN",
          "LIGHT_VOLUME_CODEC_VERSION",
          "LIGHT_VOLUME_HEADER_BYTES",
          "LightChannel",
          "LightChannelByteOffset",
          "LightChannelIndex",
          "LightChannelLength",
          "LightLevel",
          "LightLevelCandidate",
          "LightVolumeHeight",
          "NEEDS_ANY_SUPPORT",
          "NEEDS_NO_SUPPORT",
          "NON_PLACEABLE_ITEM_TYPES",
          "PLACEABLE_ITEM_TYPES",
          "RAIL_KINDS",
          "REDSTONE_BLOCK_IDS",
          "REDSTONE_POWER_MAX",
          "REDSTONE_POWER_MIN",
          "REDSTONE_POWER_STEP",
          "RENDER_KINDS",
          "SHULKER_BOX_SLOT_COUNT",
          "SOURCE_FLUID_LEVEL",
          "STORAGE_CONTAINER_CAPACITIES",
          "STORAGE_CONTAINER_KINDS",
          "TRUE_BY_DEFAULT_CAPABILITY_FLAGS",
          "UNBREAKABLE_HARDNESS",
          "UNITEMISED_BLOCK_TYPES",
          "UNREGISTERED_BLOCK_TYPES",
          "blockCapabilitiesOf",
          "blockIdOf",
          "blockIdOfFluidKind",
          "blockIdsWithCapability",
          "blockIdsWithOpacity",
          "blockLightAt",
          "blockOfPlaceableItem",
          "blockPropertiesOf",
          "blockState",
          "blockStateDefinitionOf",
          "blockTypeOfId",
          "canBlockStaySupported",
          "capabilitiesOfBlockId",
          "capabilityOf",
          "capabilityOfBlockId",
          "clampLightLevel",
          "decodeBlockState",
          "decodeLightVolume",
          "defaultBlockState",
          "dropOfBlockId",
          "effectiveBlockStateOf",
          "enchantingPowerOfBlockId",
          "encodeBlockState",
          "encodeLightVolume",
          "fluidKindOfBlockId",
          "isBlockEntity",
          "isBlockEntityPosition",
          "isBlockType",
          "isBrewingState",
          "isEmpty",
          "isFurnaceState",
          "isKnownBlockId",
          "isLightLevel",
          "isPlaceableItem",
          "isStorageContainer",
          "isSupportSensitive",
          "isSupportSensitiveBlockId",
          "itemOfBlock",
          "lightChannel",
          "lightEmissionOfBlockId",
          "lightVolume",
          "lightVolumeCellCount",
          "lightVolumeIndexOf",
          "needsOneOf",
          "opacityOfBlockId",
          "propertyOf",
          "propertyOfBlockId",
          "resolveBlock",
          "resolveBlockCapabilities",
          "resolveBlockProperties",
          "resolveDrop",
          "resolveDropItem",
          "resolvedBlockOfId",
          "satisfiesHarvestTier",
          "satisfiesSupportRule",
          "skyLightAt",
          "supportRuleOfBlockId",
          "transmitsLight",
        ]);

        type BlockDataTypesFromBarrel = {
          readonly blockEntity: import("../src/domain/block/index").BlockEntity;
          readonly blockEntityTag: import("../src/domain/block/index").BlockEntityTag;
          readonly containerSlotCount: import("../src/domain/block/index").ContainerSlotCount;
          readonly storageContainer: import("../src/domain/block/index").StorageContainer;
          readonly storageContainerKind: import("../src/domain/block/index").StorageContainerKind;
          readonly flowingFluidKind: import("../src/domain/block/index").FlowingFluidKind;
          readonly lightChannel: import("../src/domain/block/index").LightChannel;
          readonly lightChannelByteOffset: import("../src/domain/block/index").LightChannelByteOffset;
          readonly lightChannelIndex: import("../src/domain/block/index").LightChannelIndex;
          readonly lightChannelLength: import("../src/domain/block/index").LightChannelLength;
          readonly lightVolumeHeight: import("../src/domain/block/index").LightVolumeHeight;
          readonly lightVolume: import("../src/domain/block/index").LightVolume;
          readonly lightVolumeFailure: import("../src/domain/block/index").LightVolumeFailure;
        };
        type BlockDataTypesFromSources = {
          readonly blockEntity: import("../src/domain/block/block-entity-data").BlockEntity;
          readonly blockEntityTag: import("../src/domain/block/block-entity-data").BlockEntityTag;
          readonly containerSlotCount: import("../src/domain/block/block-entity-data").ContainerSlotCount;
          readonly storageContainer: import("../src/domain/block/block-entity-data").StorageContainer;
          readonly storageContainerKind: import("../src/domain/block/block-entity-data").StorageContainerKind;
          readonly flowingFluidKind: import("../src/domain/block/fluid-data").FlowingFluidKind;
          readonly lightChannel: import("../src/domain/block/light-data").LightChannel;
          readonly lightChannelByteOffset: import("../src/domain/block/light-data").LightChannelByteOffset;
          readonly lightChannelIndex: import("../src/domain/block/light-data").LightChannelIndex;
          readonly lightChannelLength: import("../src/domain/block/light-data").LightChannelLength;
          readonly lightVolumeHeight: import("../src/domain/block/light-data").LightVolumeHeight;
          readonly lightVolume: import("../src/domain/block/light-data").LightVolume;
          readonly lightVolumeFailure: import("../src/domain/block/light-data").LightVolumeFailure;
        };
        expectTypeOf<BlockDataTypesFromBarrel>().toEqualTypeOf<BlockDataTypesFromSources>();
      }),
    ));

  // The barrel is what all 15 other repositories import. A re-export dropped
  // Here is invisible to every other test in this repository but breaks the
  // Whole organisation, so it is pinned explicitly.
  it("re-exports every value the other repositories are expected to import", () =>
    Effect.runPromise(
      Effect.sync(() => {
        const expected = [
          // Brand constructors introduced or newly exposed by K-brand.
          "AngleRadians",
          "SnapshotAgeSecs",
          "PositionAxis",
          "ChunkLocalY",
          "ChunkBlockCount",
          "SectionIndex",
          "SectionLength",
          "HeightmapColumnIndex",
          "BiomeTemperature",
          "BiomeDownfall",
          "BiomeTint",
          "RandomSeed",
          "RandomIntBound",
          "RandomInt",
          "RandomFraction",
          "DataPackResourcePath",
          "LightLevelCandidate",
          "BlockHardness",
          "BlockFriction",
          "BlockBlastResistance",
          "BlockContactDamage",
          "BlockMovementDrag",
          "BlockExperiencePoints",
          "ContainerSlotCount",
          "LightChannelLength",
          "LightChannelIndex",
          "LightChannelByteOffset",
          "LightVolumeHeight",
          "BlockStateLength",
          "BlockStateIndex",
          "BlockStateByteOffset",
          "EntitySerial",
          "EntityHealthPoints",
          "EntityRosterRepairCount",
          "ExplosionRadius",
          "ExplosionBlockCount",
          "ExplosionRayStepCount",
          "ExplosionEntityCount",
          "ExplosionExposure",
          "PortalWidth",
          "PortalHeight",
          "VehicleVelocityComponent",
          "VehicleValidationPath",
          "VehicleValidationReason",
          "SulfurCubeExplosionPower",
          "SulfurCubeContactDamageAmount",
          "SulfurCubeKnockbackPower",
          "SulfurCubePushSoundImpulseThreshold",
          "SulfurCubePushSoundCooldown",
          "EffectAmplifier",
          "EffectDurationSecs",
          "FoodNutrition",
          "FoodSaturation",
          "FoodEffectProbability",
          "RandomTeleportDiameter",
          "BeeHiveTicks",
          "PotionEffectDurationTicks",
          "ContainerSlotIndex",
          "RgbColor",
          "DyeColorChannel",
          "MapDecorationCoordinate",
          "MapDecorationRotation",
          "BookGeneration",
          "TrimItemModelIndex",
          "Enchantability",
          "EnchantmentWeight",
          "ItemEnchantability",
          "EnchantmentTableLevelCost",
          "OminousBottleAmplifier",
          "FireworksFlightDuration",
          "ItemComponentNbtLong",
          "LootTableSeed",
          "ItemComponentNbtString",
          "ItemComponentNbtNumber",
          "ItemComponentNbtKey",
          "TrimArmorMaterialKey",
          "ProfileName",
          "ProfilePropertyName",
          "ProfilePropertyValue",
          "ProfilePropertySignature",
          "BookPageText",
          "BookAuthor",
          "TrimAssetName",
          "BlockStatePropertyValue",
          "ItemLock",
          "CustomModelDataFloat",
          "CustomModelDataString",
          "KineticDurationTicks",
          "KineticSpeed",
          "KineticDamageMultiplier",
          "KineticMovement",
          "ToolDurabilityDamage",
          "ToolRuleOrder",
          "ToolMiningSpeed",
          "RecipeIngredientCount",
          "RecipePriority",
          "RecipeGridDimension",
          "RecipeGridIndex",
          "RecipePatternRow",
          "RecipePatternSymbol",
          "RecipeGroup",
          "RecipeExperience",
          "RecipeCompletionCount",
          "TransmuteMaterialSlotCount",
          "BrewingFuelCharges",
          "AttackCharge",
          "AttackHitboxMargin",
          "AttackRangeDistance",
          "ChunkLocalIndex",
          "ChunkRevision",
          "LightRevision",
          "MobAttackRangeFactor",
          "SwingAnimationDuration",
          "UseSpeedMultiplier",
          "WorldEpoch",
          "VanillaResourcePath",
          "RenderDistanceChunks",
          "FieldOfViewDegrees",
          "VolumeLevel",
          "MouseSensitivity",
          "InputAction",
          "KeyCode",
          "DifficultyDamageMultiplier",
          "DifficultyHungerMultiplier",
          // Identifiers
          "WorldId",
          "StageId",
          "QaNamespaceNameSchema",
          "QaOperationNameSchema",
          "ModuleContractIdSchema",
          "ModuleContractKindSchema",
          "SaveSliceIdSchema",
          "SaveVersionSchema",
          "QaBlockPositionInput",
          "QaBlockIdOutput",
          "defineSaveMigration",
          "DamageAmountSchema",
          "ExplosionPowerSchema",
          "ExperienceLevelSchema",
          "LevelUpLevelSchema",
          "AchievementIdSchema",
          "DomainEventSchema",
          "DamageCauseSchema",
          "ExplosionSourceSchema",
          "HealthAmountSchema",
          "ExperienceAmountSchema",
          "ProjectileIdSchema",
          "Velocity3Schema",
          "EntityIdSchema",
          "DimensionIdSchema",
          "WorldIdSchema",
          "BlockIdSchema",
          "ItemIdSchema",
          "BlockPositionSchema",
          "BlockAddressSchema",
          "WorldPositionSchema",
          "SimulationTickSchema",
          "WorldRevisionSchema",
          "DimensionRevisionSchema",
          "BlockEditSchema",
          "WorldWriteBatchSchema",
          "WorldWriteCommitSchema",
          "WorldWriteChunkUnavailable",
          "WorldWriteChunkUnavailableSchema",
          "WorldWriteConflict",
          "WorldWriteInvalidBatch",
          "WorldWritePort",
          "validateWorldWriteBatch",
          "ResourceLocation",
          "NamespacedResourceLocation",
          "TagLocation",
          "UUID",
          // Strict JSON and recipe data-pack boundaries
          "isJsonValue",
          "jsonValueFromUnknown",
          "jsonValuesEqual",
          "ItemComponentPatchKey",
          "ItemComponentPatchConflictError",
          "isItemComponentPatch",
          "decodeItemComponentPatch",
          "itemComponentPatch",
          "mergeItemComponentPatches",
          "itemComponentPatchesEqual",
          // Quantities
          "StackCount",
          "MAX_STACK_COUNT",
          "DeltaTimeSecs",
          "MonotonicTimeSecs",
          "FixedDurationSecs",
          "SimulationTick",
          "InterpolationFraction",
          "SessionEpoch",
          "NonNegativeTickCount",
          "PositiveTickCount",
          "CooldownSeconds",
          "ConsumeSeconds",
          "EpochMillis",
          "MaxStackSize",
          "MaxDamage",
          "ItemDamage",
          "RepairCost",
          "WeaponDisableBlockingSeconds",
          "PotionDurationScale",
          "AdditionalTradeCost",
          "MapId",
          "BlockingDelaySeconds",
          "DisableCooldownScale",
          "DamageReductionBase",
          "DamageReductionFactor",
          "HorizontalBlockingAngle",
          "ItemDamageThreshold",
          "ItemDamageBase",
          "ItemDamageFactor",
          "EnchantmentLevel",
          "AttributeModifierAmount",
          "Bounciness",
          "EntityPhysicsModifier",
          "EntityVisibilityDistance",
          "KnockbackResistance",
          // Coordinates
          "CHUNK_SIZE_XZ",
          "BlockAxis",
          "ChunkAxis",
          "LocalAxis",
          "position",
          "blockPosition",
          "BlockPositionKey",
          "blockPositionKeyOf",
          "isBlockPositionKey",
          "blockPositionOfKey",
          "decodeBlockPositionKey",
          "BLOCK_FACES",
          "HORIZONTAL_BLOCK_FACES",
          "isBlockFace",
          "oppositeBlockFace",
          "adjacentBlockPosition",
          "horizontalBlockNeighbours",
          "blockNeighbours",
          "chunkCoord",
          "ChunkKey",
          "chunkKeyOf",
          "isChunkKey",
          "chunkCoordOfKey",
          "decodeChunkKey",
          "blockPositionOfPosition",
          "chunkCoordOfBlock",
          "localCoordOfBlock",
          "blockPositionOfChunkLocal",
          "aabb",
          "aabbOfBlock",
          "aabbIntersects",
          "aabbContainsPoint",
          // Data-pack registry
          "DataPackFormat",
          "DataPackPriority",
          "dataPackLayer",
          "dataPackLayerFromUnknown",
          "dataPackLayerFromUnknownWithId",
          "mapDataPackLayer",
          "dataPackIdCollisions",
          "selectDataPackRegistry",
          "selectDataPackRegistryChecked",
          "dataPackResourcePath",
          // Versioned chunk storage boundary
          "CHUNK_CODEC_VERSION",
          "CHUNK_HEADER_BYTES",
          "ChunkBlocks",
          "EncodedChunk",
          "ChunkHeight",
          "MAX_CHUNK_HEIGHT",
          "chunk",
          "chunkBlockCount",
          "encodeChunk",
          "decodeChunk",
          "BlockState",
          "blockState",
          // Block types
          "BLOCK_TYPES",
          "isBlockType",
          // Item types — plan.md §3.1's other literal vocabulary
          "ITEM_TYPES",
          "isItemType",
          // Stable item ids, storage codec, and stack metadata
          "ItemId",
          "ItemIdBytes",
          "ITEM_ID_MAX",
          "ITEM_ID_BYTES",
          "ITEM_REGISTRY",
          "ITEM_IDS",
          "isKnownItemId",
          "itemDefinitionOf",
          "maxStackCountOfItem",
          "itemIdOf",
          "itemTypeOfId",
          "encodeItemId",
          "decodeItemId",
          // Generic item components and their portable defaults
          "ITEM_COMPONENT_IDS",
          "ITEM_RARITIES",
          "ITEMS_WITH_SINGLE_STACK_LIMIT",
          "ITEMS_WITH_SIXTEEN_STACK_LIMIT",
          "ITEM_TOOL_COMPONENTS",
          "itemComponentStackLimitOf",
          "itemComponents",
          "itemToolComponentOf",
          "isItemComponents",
          "textComponent",
          "isTextComponent",
          "DYE_COLORS",
          "EQUIPPABLE_SLOTS",
          "potionDurationScaleComponent",
          "additionalTradeCostComponent",
          "breakSoundComponent",
          "customDataComponent",
          "entityDataComponent",
          "bucketEntityDataComponent",
          "profileComponent",
          "blockEntityDataComponent",
          "beesComponent",
          "potionContentsComponent",
          "providesBannerPatternsComponent",
          "providesTrimMaterialComponent",
          "dyeComponent",
          "dyedColorComponent",
          "customModelDataComponent",
          "mapIdComponent",
          "blockStateComponent",
          "instrumentComponent",
          "noteBlockSoundComponent",
          "recipesComponent",
          "lockComponent",
          "tooltipStyleComponent",
          "baseColorComponent",
          "equippableComponent",
          "gliderComponent",
          "deathProtectionComponent",
          "repairableComponent",
          "enchantableComponent",
          "jukeboxPlayableComponent",
          "ominousBottleAmplifierComponent",
          "paintingVariantComponent",
          "sulfurCubeContentComponent",
          "tooltipDisplayComponent",
          "isPotionDurationScaleComponent",
          "isAdditionalTradeCostComponent",
          "isSulfurCubeContentOptions",
          "isSulfurCubeContentComponent",
          "isBreakSoundComponent",
          "isCustomDataComponent",
          "isProvidesBannerPatternsComponent",
          "isProvidesTrimMaterialComponent",
          "isDyeComponent",
          "isDyedColorComponent",
          "isCustomModelDataOptions",
          "isCustomModelDataComponent",
          "isMapIdComponent",
          "isBlockStateComponent",
          "isInstrumentComponent",
          "isNoteBlockSoundComponent",
          "isRecipesComponent",
          "isLockComponent",
          "isTooltipStyleComponent",
          "isBaseColorComponent",
          "isItemComponentNbtValue",
          "isItemComponentNbtObject",
          "isEntityDataOptions",
          "isEntityDataComponent",
          "isBucketEntityDataOptions",
          "isBucketEntityDataComponent",
          "isProfileOptions",
          "isProfileComponent",
          "isBlockEntityDataOptions",
          "isBlockEntityDataComponent",
          "isBeesOptions",
          "isBeesComponent",
          "isPotionContentsOptions",
          "isPotionContentsComponent",
          "isResourceLocationProvider",
          "isEquippableOptions",
          "isEquippableComponent",
          "isGliderComponent",
          "isDeathProtectionOptions",
          "isDeathProtectionComponent",
          "isRepairableComponent",
          "isEnchantableValue",
          "isEnchantableComponent",
          "isJukeboxPlayableComponent",
          "isOminousBottleAmplifierComponent",
          "isPaintingVariantComponent",
          "isTooltipDisplayComponent",
          "SWING_ANIMATION_TYPES",
          "useEffectsComponent",
          "minimumAttackChargeComponent",
          "damageTypeComponent",
          "swingAnimationComponent",
          "attackRangeComponent",
          "isUseEffectsComponent",
          "isMinimumAttackChargeComponent",
          "isDamageTypeComponent",
          "isSwingAnimationComponent",
          "isAttackRangeComponent",
          "blocksAttacksComponent",
          "damageResistantComponent",
          "isBlocksAttacksComponent",
          "isDamageReductionRule",
          "isDamageResistantComponent",
          "isItemDamageRule",
          "ATTRIBUTE_MODIFIER_OPERATIONS",
          "ATTRIBUTE_MODIFIER_SLOTS",
          "attributeModifierDisplay",
          "attributeModifier",
          "attributeModifiersComponent",
          "isAttributeModifierDisplay",
          "isAttributeModifier",
          "isAttributeModifiersComponent",
          "enchantmentsComponent",
          "storedEnchantmentsComponent",
          "isEnchantmentLevelMap",
          "isEnchantmentsComponent",
          "isStoredEnchantmentsComponent",
          // Item stacks and recipe matching
          "maxStackCountForItem",
          "maxStackCountForStack",
          "itemStack",
          "itemStackFromUnknown",
          "isItemStack",
          "itemStackEqualsIgnoringCount",
          "itemStacksCanMerge",
          "itemStackWithCount",
          "transmuteItemStack",
          "splitItemStack",
          "mergeItemStacks",
          "applyItemComponentPatch",
          "TransferQuantity",
          // Equipment data and durability catalog
          "EQUIPMENT_SLOTS",
          "EQUIPMENT_CATALOG",
          "ITEM_DURABILITY_CATALOG",
          "itemDurabilityDefinitionFor",
          // Pure vanilla enchantment data and anvil rule sets.
          "SUPPORTED_VANILLA_ENCHANTMENT_IDS",
          "VANILLA_ENCHANTMENT_COSTS",
          "SUPPORTED_VANILLA_BOOK_ENCHANTMENT_RULES",
          "SUPPORTED_VANILLA_ITEM_ENCHANTMENT_RULES",
          "SUPPORTED_VANILLA_ENCHANTMENT_RULES",
          "SUPPORTED_VANILLA_BOOK_ANVIL_RULE_SET",
          "SUPPORTED_VANILLA_ITEM_ANVIL_RULE_SET",
          "SUPPORTED_VANILLA_ANVIL_RULE_SET",
          "MAX_RECIPE_SIDE",
          "exactly",
          "tagged",
          "craftingRecipeFromUnknown",
          "craftingRecipeDataPath",
          "cookingRecipeFromUnknown",
          "stonecuttingRecipeFromUnknown",
          "smithingTransformRecipeFromUnknown",
          "smithingTrimRecipeFromUnknown",
          "smithingRecipeFromUnknown",
          "transmuteRecipeFromUnknown",
          "portableRecipeFromUnknown",
          "recipeFromUnknown",
          "recipeDataPath",
          "recipeDataPackLayer",
          "recipeDataPackLayerFromUnknown",
          "selectRecipes",
          "recipeDataPackPath",
          "shapedRecipe",
          "shapelessRecipe",
          "craftGrid",
          "cellAt",
          "ingredientMatches",
          "VANILLA_CRAFTING_RECIPES",
          "COOKING_STATIONS",
          "VANILLA_FUEL_RULES",
          "VANILLA_SMELTING_RECIPES",
          // Pure crop and dimension data and logic
          "DIMENSIONS",
          "isDimension",
          // Entity identity brands and retained roster values
          "EntityId",
          "EntityKind",
          "isEntityId",
          "isEntityKind",
          "ENTITY_ID_PREFIX",
          "mintEntityId",
          "serialOfEntityId",
          "NO_ENTITIES",
          "repairState",
          "ENTITY_ATTRIBUTE_DEFINITIONS",
          "ENTITY_ATTRIBUTE_NAMES",
          "DEFAULT_ENTITY_ATTRIBUTES",
          "entityAttributes",
          "entityAttributeDefinitionOf",
          "effectiveBounciness",
          "isEntityAttributeOptions",
          "isEntityAttributes",
          "SULFUR_CUBE_ARCHETYPE_REGISTRY",
          "SULFUR_CUBE_ATTRIBUTE_MODIFIER_OPERATIONS",
          "SULFUR_CUBE_BLOCK_TAGS",
          "SULFUR_CUBE_COMPONENTS",
          "SULFUR_CUBE_DAMAGE_TYPES",
          "SULFUR_CUBE_DAMAGE_TYPE_TAGS",
          "SULFUR_CUBE_ENTITY_TAGS",
          "SULFUR_CUBE_GAME_EVENTS",
          "SULFUR_CUBE_ITEM_TAGS",
          "SULFUR_CUBE_PARTICLES",
          "sulfurCubeArchetype",
          "sulfurCubeArchetypeFromUnknown",
          "isSulfurCubeArchetype",
          "isSulfurCubeArchetypeOptions",
          "sulfurCubeArchetypeDataPackLayer",
          "sulfurCubeArchetypeDataPackLayerFromUnknown",
          "selectSulfurCubeArchetypes",
          "sulfurCubeArchetypeDataPath",
          "BREWING_BOTTLE_SLOTS",
          "BREWING_FUEL_ITEM",
          "BREWING_MAX_FUEL_CHARGES",
          "BREWING_TIME_SECS",
          "VANILLA_BREWING_RECIPES",
          // Pure fluid vocabulary
          "FLUID_BLOCK_IDS",
          "FLUID_MIX_BLOCK_IDS",
          "FLUID_LEVEL_MIN",
          "FLUID_LEVEL_MAX",
          "FLUID_LEVEL_STEP",
          "SOURCE_FLUID_LEVEL",
          "FLOWING_FLUID_LEVEL",
          "blockIdOfFluidKind",
          "fluidKindOfBlockId",
          // Pure food data
          "FOOD_DEFINITION_BY_ITEM",
          "VANILLA_FOOD_DEFINITIONS",
          "foodDefinitionOf",
          "CONSUMABLE_ANIMATIONS",
          "DEFAULT_CONSUMABLE_COMPONENT",
          "consumableApplyEffects",
          "consumableClearAllEffects",
          "consumableComponent",
          "foodComponentOf",
          "consumableComponentOf",
          "consumablePlaySound",
          "consumableRemoveEffects",
          "consumableStatusEffect",
          "consumableTeleportRandomly",
          "useRemainderComponentOf",
          "itemUseComponentsOf",
          "isConsumableComponent",
          "isConsumableEffect",
          "isConsumableStatusEffect",
          "isFoodComponent",
          "isItemUseComponents",
          "isUseRemainderComponent",
          "useCooldownComponent",
          "cooldownExpiresAt",
          "isCooldownActive",
          "isUseCooldownComponent",
          "weaponComponent",
          "isWeaponComponent",
          // Pure redstone vocabulary
          "REDSTONE_POWER_MIN",
          "REDSTONE_POWER_MAX",
          "REDSTONE_POWER_STEP",
          "REDSTONE_BLOCK_IDS",
          // Pure Nether portal frame geometry
          "MIN_PORTAL_WIDTH",
          "MAX_PORTAL_WIDTH",
          "MIN_PORTAL_HEIGHT",
          "MAX_PORTAL_HEIGHT",
          // Pure explosion vocabulary and resistance lookup
          "DEFAULT_EXPLOSION_LIMITS",
          "compileToolComponent",
          "resolveToolMiningProperties",
          "isToolComponent",
          "ANVIL_TOO_EXPENSIVE_LEVEL",
          "ANVIL_REPAIR_BONUS_RATIO",
          // The block -> item bridge (audit §6-8's intersection, derived)
          "PLACEABLE_ITEM_TYPES",
          "NON_PLACEABLE_ITEM_TYPES",
          "UNITEMISED_BLOCK_TYPES",
          "isPlaceableItem",
          "itemOfBlock",
          "blockOfPlaceableItem",
          // Block capability flags (booleans)
          "BLOCK_CAPABILITY_DEFAULTS",
          "BLOCK_CAPABILITY_FLAGS",
          "TRUE_BY_DEFAULT_CAPABILITY_FLAGS",
          "resolveBlockCapabilities",
          "capabilityOf",
          // Block properties (typed values)
          "BLOCK_PROPERTY_DEFAULTS",
          "UNBREAKABLE_HARDNESS",
          "BLOCK_PROPERTY_NAMES",
          "BLOCK_OPACITIES",
          "FLUID_KINDS",
          "COLLISION_SHAPES",
          "RENDER_KINDS",
          "RAIL_KINDS",
          "LIGHT_LEVEL_MIN",
          "LIGHT_LEVEL_MAX",
          "LightLevel",
          "isLightLevel",
          "clampLightLevel",
          "resolveBlockProperties",
          "propertyOf",
          // The two struct properties, kept in their own module for API-lock review
          "HARVEST_TOOL_CATEGORIES",
          "HARVEST_TIERS",
          "DEFAULT_HARVEST_TOOL",
          "DEFAULT_BLOCK_DROP",
          "satisfiesHarvestTier",
          "resolveDropItem",
          "BARE_HANDED",
          "resolveDrop",
          // SupportRule (audit §4.6), in its own module for the same reason: its
          // Value is a list of BLOCK NAMES, so it is the one property that can go
          // Stale when a different block's row changes.
          "NEEDS_NO_SUPPORT",
          "NEEDS_ANY_SUPPORT",
          "needsOneOf",
          "isSupportSensitive",
          "satisfiesSupportRule",
          // Block definitions
          "blockCapabilitiesOf",
          "blockPropertiesOf",
          "resolveBlock",
          "AUDITED_CAPABILITY_NAMES",
          "DOWNSTREAM_CAPABILITIES",
          // Block registry — the numeric-id codec and the table
          "BlockId",
          "BLOCK_ID_MAX",
          "AIR_BLOCK_ID",
          "isEmpty",
          "BLOCK_REGISTRY",
          "BLOCK_IDS",
          "isKnownBlockId",
          "blockIdOf",
          "blockTypeOfId",
          "resolvedBlockOfId",
          "capabilityOfBlockId",
          "propertyOfBlockId",
          "capabilitiesOfBlockId",
          "blockIdsWithCapability",
          "blockIdsWithOpacity",
          "BlockEnchantingPowerSchema",
          "enchantingPowerOfBlockId",
          // The named light readings — mc-worldgen mirrors these three by name,
          // Because it cannot restate the generic property machinery to ask two
          // Questions. See `domain/block-registry.ts` on why they are the only
          // Named property readings kernel exports.
          "opacityOfBlockId",
          "lightEmissionOfBlockId",
          "transmitsLight",
          // The support readings and the two-byte join. `canBlockStaySupported` is
          // `dropOfBlockId`'s shape — a join no single accessor can express — and
          // Mx-gameplay is its consumer.
          "supportRuleOfBlockId",
          "isSupportSensitiveBlockId",
          "canBlockStaySupported",
          "dropOfBlockId",
          "UNREGISTERED_BLOCK_TYPES",
          // Camera
          "snapshotAgeSecs",
          // Clock
          "ClockPort",
          "fixedClock",
          "FixedClockLayer",
          "monotonicSecs",
          "wallClockEpochMillis",
          // Frame timing
          "MIN_FRAME_DELTA_SECS",
          "MAX_FRAME_DELTA_SECS",
          "FIRST_FRAME_DELTA_SECS",
          "clampFrameDelta",
          "frameDeltaBetween",
          "frameDeltaLossSecs",
          "frameDeltaLossBetween",
          "tickDuration",
          "physicsSubstepDuration",
          "addTick",
          "secondsForTicks",
          "interpolationFraction",
          // Pure weather vocabulary
          "WEATHERS",
          "DEFAULT_WEATHER_REMAINING_SECS",
          "isWeather",
          "DEFAULT_SETTINGS",
          "GRAPHICS_QUALITIES",
          "MAX_FOV_DEGREES",
          "MAX_MOUSE_SENSITIVITY",
          "MAX_RENDER_DISTANCE",
          "MAX_VOLUME",
          "MIN_FOV_DEGREES",
          "MIN_MOUSE_SENSITIVITY",
          "MIN_RENDER_DISTANCE",
          "MIN_VOLUME",
          "normaliseKeyBindings",
          "normaliseSettings",
          "rebindKey",
          "unbindKey",
          // Pure vehicle vocabulary
          "VEHICLE_TYPES",
          "isVehicleType",
          "VehicleId",
          "OccupantId",
        ];

        for (const name of expected) {
          expect(Object.keys(kernel)).toContain(name);
        }
      }),
    ));

  it("exposes the same implementations through the barrel as through the modules", () =>
    Effect.runPromise(
      Effect.sync(() => {
        expect(kernel.isBlockType).toBe(isBlockType);
        expect(kernel.BLOCK_TYPES).toBe(BLOCK_TYPES);
        expect(kernel.isItemType).toBe(isItemType);
        expect(kernel.ITEM_TYPES).toBe(ITEM_TYPES);
        expect(kernel.ITEM_REGISTRY).toBe(ITEM_REGISTRY);
        expect(kernel.itemIdOf).toBe(itemIdOf);
        expect(kernel.itemStack).toBe(itemStackModule.itemStack);
        expect(kernel.maxStackCountForStack).toBe(
          itemStackModule.maxStackCountForStack,
        );
        expect(kernel.itemStackFromUnknown).toBe(
          itemStackModule.itemStackFromUnknown,
        );
        expect(kernel.isItemStack).toBe(itemStackModule.isItemStack);
        expect(kernel.itemStackEqualsIgnoringCount).toBe(
          itemStackModule.itemStackEqualsIgnoringCount,
        );
        expect(kernel.itemStacksCanMerge).toBe(
          itemStackModule.itemStacksCanMerge,
        );
        expect(kernel.itemStackWithCount).toBe(
          itemStackModule.itemStackWithCount,
        );
        expect(kernel.transmuteItemStack).toBe(
          itemStackModule.transmuteItemStack,
        );
        expect(kernel.splitItemStack).toBe(itemStackModule.splitItemStack);
        expect(kernel.mergeItemStacks).toBe(itemStackModule.mergeItemStacks);
        expect(kernel.ItemComponentPatchConflictError).toBe(
          itemComponentPatchModule.ItemComponentPatchConflictError,
        );
        expect(kernel.decodeItemComponentPatch).toBe(
          itemComponentPatchModule.decodeItemComponentPatch,
        );
        expect(kernel.mergeItemComponentPatches).toBe(
          itemComponentPatchModule.mergeItemComponentPatches,
        );
        expect(kernel.applyItemComponentPatch).toBe(
          itemComponentPatchModule.applyItemComponentPatch,
        );
        expect(kernel.TransferQuantity).toBe(
          quantitiesModule.TransferQuantity,
        );
        expect(kernel.TagLocation).toBe(identifiersModule.TagLocation);
        expect(kernel.UUID).toBe(identifiersModule.UUID);
        expect(kernel.ResourceLocation).toBe(
          identifiersModule.ResourceLocation,
        );
        expect(kernel.NamespacedResourceLocation).toBe(
          identifiersModule.NamespacedResourceLocation,
        );
        expect(kernel.isJsonValue).toBe(jsonValueModule.isJsonValue);
        expect(kernel.jsonValueFromUnknown).toBe(
          jsonValueModule.jsonValueFromUnknown,
        );
        expect(kernel.jsonValuesEqual).toBe(jsonValueModule.jsonValuesEqual);
        expect(kernel.ItemComponentPatchKey).toBe(
          itemComponentPatchModule.ItemComponentPatchKey,
        );
        expect(kernel.isItemComponentPatch).toBe(
          itemComponentPatchModule.isItemComponentPatch,
        );
        expect(kernel.decodeItemComponentPatch).toBe(
          itemComponentPatchModule.decodeItemComponentPatch,
        );
        expect(kernel.itemComponentPatch).toBe(
          itemComponentPatchModule.itemComponentPatch,
        );
        expect(kernel.itemComponentPatchesEqual).toBe(
          itemComponentPatchModule.itemComponentPatchesEqual,
        );
        expect(kernel.DataPackFormat).toBe(
          dataPackRegistryModule.DataPackFormat,
        );
        expect(kernel.DataPackPriority).toBe(
          dataPackRegistryModule.DataPackPriority,
        );
        expect(kernel.dataPackLayer).toBe(dataPackRegistryModule.dataPackLayer);
        expect(kernel.dataPackLayerFromUnknown).toBe(
          dataPackRegistryModule.dataPackLayerFromUnknown,
        );
        expect(kernel.dataPackLayerFromUnknownWithId).toBe(
          dataPackRegistryModule.dataPackLayerFromUnknownWithId,
        );
        expect(kernel.mapDataPackLayer).toBe(
          dataPackRegistryModule.mapDataPackLayer,
        );
        expect(kernel.selectDataPackRegistry).toBe(
          dataPackRegistryModule.selectDataPackRegistry,
        );
        expect(kernel.dataPackIdCollisions).toBe(
          dataPackRegistryModule.dataPackIdCollisions,
        );
        expect(kernel.selectDataPackRegistryChecked).toBe(
          dataPackRegistryModule.selectDataPackRegistryChecked,
        );
        expect(kernel.dataPackResourcePath).toBe(
          dataPackRegistryModule.dataPackResourcePath,
        );
        expect(kernel.MAX_STACK_COUNT).toBe(quantitiesModule.MAX_STACK_COUNT);
        expect(kernel.StackCount).toBe(quantitiesModule.StackCount);
        expect(kernel.DeltaTimeSecs).toBe(quantitiesModule.DeltaTimeSecs);
        expect(kernel.MonotonicTimeSecs).toBe(
          quantitiesModule.MonotonicTimeSecs,
        );
        expect(kernel.FixedDurationSecs).toBe(quantitiesModule.FixedDurationSecs);
        expect(kernel.SimulationTick).toBe(quantitiesModule.SimulationTick);
        expect(kernel.InterpolationFraction).toBe(
          quantitiesModule.InterpolationFraction,
        );
        expect(kernel.SessionEpoch).toBe(quantitiesModule.SessionEpoch);
        expect(kernel.NonNegativeTickCount).toBe(
          quantitiesModule.NonNegativeTickCount,
        );
        expect(kernel.PositiveTickCount).toBe(quantitiesModule.PositiveTickCount);
        expect(kernel.CooldownSeconds).toBe(quantitiesModule.CooldownSeconds);
        expect(kernel.ConsumeSeconds).toBe(quantitiesModule.ConsumeSeconds);
        expect(kernel.EpochMillis).toBe(quantitiesModule.EpochMillis);
        expect(kernel.WeaponDisableBlockingSeconds).toBe(
          quantitiesModule.WeaponDisableBlockingSeconds,
        );
        expect(kernel.PotionDurationScale).toBe(
          quantitiesModule.PotionDurationScale,
        );
        expect(kernel.AdditionalTradeCost).toBe(
          quantitiesModule.AdditionalTradeCost,
        );
        expect(kernel.MapId).toBe(quantitiesModule.MapId);
        expect(kernel.BlockingDelaySeconds).toBe(
          quantitiesModule.BlockingDelaySeconds,
        );
        expect(kernel.DisableCooldownScale).toBe(
          quantitiesModule.DisableCooldownScale,
        );
        expect(kernel.DamageReductionBase).toBe(
          quantitiesModule.DamageReductionBase,
        );
        expect(kernel.DamageReductionFactor).toBe(
          quantitiesModule.DamageReductionFactor,
        );
        expect(kernel.HorizontalBlockingAngle).toBe(
          quantitiesModule.HorizontalBlockingAngle,
        );
        expect(kernel.ItemDamageThreshold).toBe(
          quantitiesModule.ItemDamageThreshold,
        );
        expect(kernel.ItemDamageBase).toBe(quantitiesModule.ItemDamageBase);
        expect(kernel.ItemDamageFactor).toBe(quantitiesModule.ItemDamageFactor);
        expect(kernel.EnchantmentLevel).toBe(quantitiesModule.EnchantmentLevel);
        expect(kernel.AttributeModifierAmount).toBe(
          quantitiesModule.AttributeModifierAmount,
        );
        expect(kernel.Bounciness).toBe(quantitiesModule.Bounciness);
        expect(kernel.EntityPhysicsModifier).toBe(
          quantitiesModule.EntityPhysicsModifier,
        );
        expect(kernel.EntityVisibilityDistance).toBe(
          quantitiesModule.EntityVisibilityDistance,
        );
        expect(kernel.KnockbackResistance).toBe(
          quantitiesModule.KnockbackResistance,
        );
        expect(kernel.ITEM_COMPONENT_IDS).toBe(
          itemComponentsModule.ITEM_COMPONENT_IDS,
        );
        expect(kernel.ITEM_RARITIES).toBe(itemComponentsModule.ITEM_RARITIES);
        expect(kernel.ITEMS_WITH_SINGLE_STACK_LIMIT).toBe(
          itemComponentsModule.ITEMS_WITH_SINGLE_STACK_LIMIT,
        );
        expect(kernel.ITEMS_WITH_SIXTEEN_STACK_LIMIT).toBe(
          itemComponentsModule.ITEMS_WITH_SIXTEEN_STACK_LIMIT,
        );
        expect(kernel.ITEM_TOOL_COMPONENTS).toBe(
          itemComponentsModule.ITEM_TOOL_COMPONENTS,
        );
        expect(kernel.itemComponentStackLimitOf).toBe(
          itemComponentsModule.itemComponentStackLimitOf,
        );
        expect(kernel.itemComponents).toBe(itemComponentsModule.itemComponents);
        expect(kernel.itemToolComponentOf).toBe(
          itemComponentsModule.itemToolComponentOf,
        );
        expect(kernel.isItemComponents).toBe(
          itemComponentsModule.isItemComponents,
        );
        expect(kernel.textComponent).toBe(textComponentModule.textComponent);
        expect(kernel.isTextComponent).toBe(
          textComponentModule.isTextComponent,
        );
        expect(kernel.DYE_COLORS).toBe(itemComponentValuesModule.DYE_COLORS);
        expect(kernel.EQUIPPABLE_SLOTS).toBe(
          itemComponentValuesModule.EQUIPPABLE_SLOTS,
        );
        expect(kernel.potionDurationScaleComponent).toBe(
          itemComponentValuesModule.potionDurationScaleComponent,
        );
        expect(kernel.additionalTradeCostComponent).toBe(
          itemComponentValuesModule.additionalTradeCostComponent,
        );
        expect(kernel.breakSoundComponent).toBe(
          itemComponentValuesModule.breakSoundComponent,
        );
        expect(kernel.customDataComponent).toBe(
          itemComponentValuesModule.customDataComponent,
        );
        expect(kernel.entityDataComponent).toBe(
          itemComponentValuesModule.entityDataComponent,
        );
        expect(kernel.bucketEntityDataComponent).toBe(
          itemComponentValuesModule.bucketEntityDataComponent,
        );
        expect(kernel.profileComponent).toBe(
          itemComponentValuesModule.profileComponent,
        );
        expect(kernel.blockEntityDataComponent).toBe(
          itemComponentValuesModule.blockEntityDataComponent,
        );
        expect(kernel.beesComponent).toBe(
          itemComponentValuesModule.beesComponent,
        );
        expect(kernel.potionContentsComponent).toBe(
          itemComponentValuesModule.potionContentsComponent,
        );
        expect(kernel.providesBannerPatternsComponent).toBe(
          itemComponentValuesModule.providesBannerPatternsComponent,
        );
        expect(kernel.providesTrimMaterialComponent).toBe(
          itemComponentValuesModule.providesTrimMaterialComponent,
        );
        expect(kernel.dyeComponent).toBe(
          itemComponentValuesModule.dyeComponent,
        );
        expect(kernel.dyedColorComponent).toBe(
          itemComponentValuesModule.dyedColorComponent,
        );
        expect(kernel.customModelDataComponent).toBe(
          itemComponentValuesModule.customModelDataComponent,
        );
        expect(kernel.mapIdComponent).toBe(
          itemComponentValuesModule.mapIdComponent,
        );
        expect(kernel.blockStateComponent).toBe(
          itemComponentValuesModule.blockStateComponent,
        );
        expect(kernel.instrumentComponent).toBe(
          itemComponentValuesModule.instrumentComponent,
        );
        expect(kernel.noteBlockSoundComponent).toBe(
          itemComponentValuesModule.noteBlockSoundComponent,
        );
        expect(kernel.recipesComponent).toBe(
          itemComponentValuesModule.recipesComponent,
        );
        expect(kernel.lockComponent).toBe(
          itemComponentValuesModule.lockComponent,
        );
        expect(kernel.tooltipStyleComponent).toBe(
          itemComponentValuesModule.tooltipStyleComponent,
        );
        expect(kernel.baseColorComponent).toBe(
          itemComponentValuesModule.baseColorComponent,
        );
        expect(kernel.equippableComponent).toBe(
          itemComponentValuesModule.equippableComponent,
        );
        expect(kernel.gliderComponent).toBe(
          itemComponentValuesModule.gliderComponent,
        );
        expect(kernel.deathProtectionComponent).toBe(
          itemComponentValuesModule.deathProtectionComponent,
        );
        expect(kernel.repairableComponent).toBe(
          itemComponentValuesModule.repairableComponent,
        );
        expect(kernel.enchantableComponent).toBe(
          itemComponentValuesModule.enchantableComponent,
        );
        expect(kernel.jukeboxPlayableComponent).toBe(
          itemComponentValuesModule.jukeboxPlayableComponent,
        );
        expect(kernel.ominousBottleAmplifierComponent).toBe(
          itemComponentValuesModule.ominousBottleAmplifierComponent,
        );
        expect(kernel.paintingVariantComponent).toBe(
          itemComponentValuesModule.paintingVariantComponent,
        );
        expect(kernel.sulfurCubeContentComponent).toBe(
          itemComponentValuesModule.sulfurCubeContentComponent,
        );
        expect(kernel.tooltipDisplayComponent).toBe(
          itemComponentValuesModule.tooltipDisplayComponent,
        );
        expect(kernel.isPotionDurationScaleComponent).toBe(
          itemComponentValuesModule.isPotionDurationScaleComponent,
        );
        expect(kernel.isAdditionalTradeCostComponent).toBe(
          itemComponentValuesModule.isAdditionalTradeCostComponent,
        );
        expect(kernel.isSulfurCubeContentOptions).toBe(
          itemComponentValuesModule.isSulfurCubeContentOptions,
        );
        expect(kernel.isSulfurCubeContentComponent).toBe(
          itemComponentValuesModule.isSulfurCubeContentComponent,
        );
        expect(kernel.isBreakSoundComponent).toBe(
          itemComponentValuesModule.isBreakSoundComponent,
        );
        expect(kernel.isProvidesBannerPatternsComponent).toBe(
          itemComponentValuesModule.isProvidesBannerPatternsComponent,
        );
        expect(kernel.isProvidesTrimMaterialComponent).toBe(
          itemComponentValuesModule.isProvidesTrimMaterialComponent,
        );
        expect(kernel.isDyeComponent).toBe(
          itemComponentValuesModule.isDyeComponent,
        );
        expect(kernel.isDyedColorComponent).toBe(
          itemComponentValuesModule.isDyedColorComponent,
        );
        expect(kernel.isCustomModelDataOptions).toBe(
          itemComponentValuesModule.isCustomModelDataOptions,
        );
        expect(kernel.isCustomModelDataComponent).toBe(
          itemComponentValuesModule.isCustomModelDataComponent,
        );
        expect(kernel.isMapIdComponent).toBe(
          itemComponentValuesModule.isMapIdComponent,
        );
        expect(kernel.isBlockStateComponent).toBe(
          itemComponentValuesModule.isBlockStateComponent,
        );
        expect(kernel.isInstrumentComponent).toBe(
          itemComponentValuesModule.isInstrumentComponent,
        );
        expect(kernel.isNoteBlockSoundComponent).toBe(
          itemComponentValuesModule.isNoteBlockSoundComponent,
        );
        expect(kernel.isRecipesComponent).toBe(
          itemComponentValuesModule.isRecipesComponent,
        );
        expect(kernel.isLockComponent).toBe(
          itemComponentValuesModule.isLockComponent,
        );
        expect(kernel.isTooltipStyleComponent).toBe(
          itemComponentValuesModule.isTooltipStyleComponent,
        );
        expect(kernel.isBaseColorComponent).toBe(
          itemComponentValuesModule.isBaseColorComponent,
        );
        expect(kernel.isItemComponentNbtValue).toBe(
          itemComponentValuesModule.isItemComponentNbtValue,
        );
        expect(kernel.isItemComponentNbtObject).toBe(
          itemComponentValuesModule.isItemComponentNbtObject,
        );
        expect(kernel.isEntityDataOptions).toBe(
          itemComponentValuesModule.isEntityDataOptions,
        );
        expect(kernel.isEntityDataComponent).toBe(
          itemComponentValuesModule.isEntityDataComponent,
        );
        expect(kernel.isBucketEntityDataOptions).toBe(
          itemComponentValuesModule.isBucketEntityDataOptions,
        );
        expect(kernel.isBucketEntityDataComponent).toBe(
          itemComponentValuesModule.isBucketEntityDataComponent,
        );
        expect(kernel.isProfileOptions).toBe(
          itemComponentValuesModule.isProfileOptions,
        );
        expect(kernel.isProfileComponent).toBe(
          itemComponentValuesModule.isProfileComponent,
        );
        expect(kernel.isBlockEntityDataOptions).toBe(
          itemComponentValuesModule.isBlockEntityDataOptions,
        );
        expect(kernel.isBlockEntityDataComponent).toBe(
          itemComponentValuesModule.isBlockEntityDataComponent,
        );
        expect(kernel.isBeesOptions).toBe(
          itemComponentValuesModule.isBeesOptions,
        );
        expect(kernel.isBeesComponent).toBe(
          itemComponentValuesModule.isBeesComponent,
        );
        expect(kernel.isPotionContentsOptions).toBe(
          itemComponentValuesModule.isPotionContentsOptions,
        );
        expect(kernel.isPotionContentsComponent).toBe(
          itemComponentValuesModule.isPotionContentsComponent,
        );
        expect(kernel.isResourceLocationProvider).toBe(
          itemComponentValuesModule.isResourceLocationProvider,
        );
        expect(kernel.isEquippableOptions).toBe(
          itemComponentValuesModule.isEquippableOptions,
        );
        expect(kernel.isEquippableComponent).toBe(
          itemComponentValuesModule.isEquippableComponent,
        );
        expect(kernel.isGliderComponent).toBe(
          itemComponentValuesModule.isGliderComponent,
        );
        expect(kernel.isDeathProtectionOptions).toBe(
          itemComponentValuesModule.isDeathProtectionOptions,
        );
        expect(kernel.isDeathProtectionComponent).toBe(
          itemComponentValuesModule.isDeathProtectionComponent,
        );
        expect(kernel.isRepairableComponent).toBe(
          itemComponentValuesModule.isRepairableComponent,
        );
        expect(kernel.isEnchantableValue).toBe(
          itemComponentValuesModule.isEnchantableValue,
        );
        expect(kernel.isEnchantableComponent).toBe(
          itemComponentValuesModule.isEnchantableComponent,
        );
        expect(kernel.isJukeboxPlayableComponent).toBe(
          itemComponentValuesModule.isJukeboxPlayableComponent,
        );
        expect(kernel.isOminousBottleAmplifierComponent).toBe(
          itemComponentValuesModule.isOminousBottleAmplifierComponent,
        );
        expect(kernel.isPaintingVariantComponent).toBe(
          itemComponentValuesModule.isPaintingVariantComponent,
        );
        expect(kernel.isTooltipDisplayComponent).toBe(
          itemComponentValuesModule.isTooltipDisplayComponent,
        );
        expect(kernel.ATTRIBUTE_MODIFIER_OPERATIONS).toBe(
          itemAttributeModifiersModule.ATTRIBUTE_MODIFIER_OPERATIONS,
        );
        expect(kernel.ATTRIBUTE_MODIFIER_SLOTS).toBe(
          itemAttributeModifiersModule.ATTRIBUTE_MODIFIER_SLOTS,
        );
        expect(kernel.attributeModifierDisplay).toBe(
          itemAttributeModifiersModule.attributeModifierDisplay,
        );
        expect(kernel.attributeModifier).toBe(
          itemAttributeModifiersModule.attributeModifier,
        );
        expect(kernel.attributeModifiersComponent).toBe(
          itemAttributeModifiersModule.attributeModifiersComponent,
        );
        expect(kernel.isAttributeModifierDisplay).toBe(
          itemAttributeModifiersModule.isAttributeModifierDisplay,
        );
        expect(kernel.isAttributeModifier).toBe(
          itemAttributeModifiersModule.isAttributeModifier,
        );
        expect(kernel.isAttributeModifiersComponent).toBe(
          itemAttributeModifiersModule.isAttributeModifiersComponent,
        );
        expect(kernel.SWING_ANIMATION_TYPES).toBe(
          itemCombatModule.SWING_ANIMATION_TYPES,
        );
        expect(kernel.useEffectsComponent).toBe(
          itemCombatModule.useEffectsComponent,
        );
        expect(kernel.minimumAttackChargeComponent).toBe(
          itemCombatModule.minimumAttackChargeComponent,
        );
        expect(kernel.damageTypeComponent).toBe(
          itemCombatModule.damageTypeComponent,
        );
        expect(kernel.swingAnimationComponent).toBe(
          itemCombatModule.swingAnimationComponent,
        );
        expect(kernel.attackRangeComponent).toBe(
          itemCombatModule.attackRangeComponent,
        );
        expect(kernel.isUseEffectsComponent).toBe(
          itemCombatModule.isUseEffectsComponent,
        );
        expect(kernel.isMinimumAttackChargeComponent).toBe(
          itemCombatModule.isMinimumAttackChargeComponent,
        );
        expect(kernel.isDamageTypeComponent).toBe(
          itemCombatModule.isDamageTypeComponent,
        );
        expect(kernel.isSwingAnimationComponent).toBe(
          itemCombatModule.isSwingAnimationComponent,
        );
        expect(kernel.isAttackRangeComponent).toBe(
          itemCombatModule.isAttackRangeComponent,
        );
        expect(kernel.blocksAttacksComponent).toBe(
          itemDefenseModule.blocksAttacksComponent,
        );
        expect(kernel.damageResistantComponent).toBe(
          itemDefenseModule.damageResistantComponent,
        );
        expect(kernel.isBlocksAttacksComponent).toBe(
          itemDefenseModule.isBlocksAttacksComponent,
        );
        expect(kernel.isDamageReductionRule).toBe(
          itemDefenseModule.isDamageReductionRule,
        );
        expect(kernel.isDamageResistantComponent).toBe(
          itemDefenseModule.isDamageResistantComponent,
        );
        expect(kernel.isItemDamageRule).toBe(
          itemDefenseModule.isItemDamageRule,
        );
        expect(kernel.enchantmentsComponent).toBe(
          itemEnchantmentsModule.enchantmentsComponent,
        );
        expect(kernel.storedEnchantmentsComponent).toBe(
          itemEnchantmentsModule.storedEnchantmentsComponent,
        );
        expect(kernel.isEnchantmentLevelMap).toBe(
          itemEnchantmentsModule.isEnchantmentLevelMap,
        );
        expect(kernel.isEnchantmentsComponent).toBe(
          itemEnchantmentsModule.isEnchantmentsComponent,
        );
        expect(kernel.isStoredEnchantmentsComponent).toBe(
          itemEnchantmentsModule.isStoredEnchantmentsComponent,
        );
        expect(kernel.isToolComponent).toBe(
          toolComponentModule.isToolComponent,
        );
        expect(kernel.weaponComponent).toBe(weaponModule.weaponComponent);
        expect(kernel.isWeaponComponent).toBe(weaponModule.isWeaponComponent);
        expect(kernel.EQUIPMENT_CATALOG).toBe(
          equipmentModule.EQUIPMENT_CATALOG,
        );
        expect(kernel.ITEM_DURABILITY_CATALOG).toBe(
          equipmentModule.ITEM_DURABILITY_CATALOG,
        );
        expect(kernel.SUPPORTED_VANILLA_ANVIL_RULE_SET).toBe(
          enchantmentModule.SUPPORTED_VANILLA_ANVIL_RULE_SET,
        );
        expect(kernel).not.toHaveProperty("AnvilEnchantmentId");
        expect(kernel).not.toHaveProperty("AnvilCustomName");
        expect(kernel).not.toHaveProperty("AnvilMaterialCost");
        expect(kernel.MIN_FRAME_DELTA_SECS).toBe(
          frameTimingModule.MIN_FRAME_DELTA_SECS,
        );
        expect(kernel.MAX_FRAME_DELTA_SECS).toBe(
          frameTimingModule.MAX_FRAME_DELTA_SECS,
        );
        expect(kernel.FIRST_FRAME_DELTA_SECS).toBe(
          frameTimingModule.FIRST_FRAME_DELTA_SECS,
        );
        expect(kernel.clampFrameDelta).toBe(frameTimingModule.clampFrameDelta);
        expect(kernel.frameDeltaBetween).toBe(
          frameTimingModule.frameDeltaBetween,
        );
        expect(kernel.frameDeltaLossSecs).toBe(
          frameTimingModule.frameDeltaLossSecs,
        );
        expect(kernel.frameDeltaLossBetween).toBe(
          frameTimingModule.frameDeltaLossBetween,
        );
        expect(kernel.tickDuration).toBe(frameTimingModule.tickDuration);
        expect(kernel.physicsSubstepDuration).toBe(
          frameTimingModule.physicsSubstepDuration,
        );
        expect(kernel.addTick).toBe(frameTimingModule.addTick);
        expect(kernel.secondsForTicks).toBe(frameTimingModule.secondsForTicks);
        expect(kernel.interpolationFraction).toBe(
          frameTimingModule.interpolationFraction,
        );
        expect(kernel.WEATHERS).toBe(weatherModule.WEATHERS);
        expect(kernel.DEFAULT_WEATHER_REMAINING_SECS).toBe(
          weatherModule.DEFAULT_WEATHER_REMAINING_SECS,
        );
        expect(kernel.isWeather).toBe(weatherModule.isWeather);
        expect(kernel.VEHICLE_TYPES).toBe(vehicleModule.VEHICLE_TYPES);
        expect(kernel.isVehicleType).toBe(vehicleModule.isVehicleType);
        expect(kernel.VehicleId).toBe(vehicleModule.VehicleId);
        expect(kernel.OccupantId).toBe(vehicleModule.OccupantId);
        expect(kernel.craftingRecipeFromUnknown).toBe(
          recipeJsonModule.craftingRecipeFromUnknown,
        );
        expect(kernel.craftingRecipeDataPath).toBe(
          recipeJsonModule.craftingRecipeDataPath,
        );
        expect(kernel.cookingRecipeFromUnknown).toBe(
          recipeJsonModule.cookingRecipeFromUnknown,
        );
        expect(kernel.stonecuttingRecipeFromUnknown).toBe(
          recipeJsonModule.stonecuttingRecipeFromUnknown,
        );
        expect(kernel.smithingTransformRecipeFromUnknown).toBe(
          recipeJsonModule.smithingTransformRecipeFromUnknown,
        );
        expect(kernel.smithingTrimRecipeFromUnknown).toBe(
          recipeJsonModule.smithingTrimRecipeFromUnknown,
        );
        expect(kernel.smithingRecipeFromUnknown).toBe(
          recipeJsonModule.smithingRecipeFromUnknown,
        );
        expect(kernel.transmuteRecipeFromUnknown).toBe(
          recipeJsonModule.transmuteRecipeFromUnknown,
        );
        expect(kernel.portableRecipeFromUnknown).toBe(
          recipeJsonModule.portableRecipeFromUnknown,
        );
        expect(kernel.recipeFromUnknown).toBe(
          recipeJsonModule.recipeFromUnknown,
        );
        expect(kernel.recipeDataPath).toBe(recipeJsonModule.recipeDataPath);
        expect(kernel.recipeDataPackLayer).toBe(
          recipeRegistryModule.recipeDataPackLayer,
        );
        expect(kernel.recipeDataPackLayerFromUnknown).toBe(
          recipeRegistryModule.recipeDataPackLayerFromUnknown,
        );
        expect(kernel.selectRecipes).toBe(recipeRegistryModule.selectRecipes);
        expect(kernel.recipeDataPackPath).toBe(
          recipeRegistryModule.recipeDataPackPath,
        );
        expect(kernel.VANILLA_CRAFTING_RECIPES).toBe(
          recipeModule.VANILLA_CRAFTING_RECIPES,
        );
        expect(kernel.VANILLA_SMELTING_RECIPES).toBe(
          smeltingModule.VANILLA_SMELTING_RECIPES,
        );
        expect(kernel.DIMENSIONS).toBe(dimensionModule.DIMENSIONS);
        expect(kernel.isDimension).toBe(dimensionModule.isDimension);
        expect(kernel.EntityId).toBe(entityModule.EntityId);
        expect(kernel.EntityKind).toBe(entityModule.EntityKind);
        expect(kernel.isEntityId).toBe(entityModule.isEntityId);
        expect(kernel.isEntityKind).toBe(entityModule.isEntityKind);
        expect(kernel.ENTITY_ID_PREFIX).toBe(entityModule.ENTITY_ID_PREFIX);
        expect(kernel.mintEntityId).toBe(entityModule.mintEntityId);
        expect(kernel.serialOfEntityId).toBe(entityModule.serialOfEntityId);
        expect(kernel.NO_ENTITIES).toBe(entityModule.NO_ENTITIES);
        expect(kernel.repairState).toBe(entityModule.repairState);
        expect(kernel.ENTITY_ATTRIBUTE_DEFINITIONS).toBe(
          entityModule.ENTITY_ATTRIBUTE_DEFINITIONS,
        );
        expect(kernel.ENTITY_ATTRIBUTE_NAMES).toBe(
          entityModule.ENTITY_ATTRIBUTE_NAMES,
        );
        expect(kernel.DEFAULT_ENTITY_ATTRIBUTES).toBe(
          entityModule.DEFAULT_ENTITY_ATTRIBUTES,
        );
        expect(kernel.entityAttributes).toBe(entityModule.entityAttributes);
        expect(kernel.entityAttributeDefinitionOf).toBe(
          entityModule.entityAttributeDefinitionOf,
        );
        expect(kernel.effectiveBounciness).toBe(
          entityModule.effectiveBounciness,
        );
        expect(kernel.isEntityAttributeOptions).toBe(
          entityModule.isEntityAttributeOptions,
        );
        expect(kernel.isEntityAttributes).toBe(entityModule.isEntityAttributes);
        expect(kernel.SULFUR_CUBE_ARCHETYPE_REGISTRY).toBe(
          sulfurCubeModule.SULFUR_CUBE_ARCHETYPE_REGISTRY,
        );
        expect(kernel.SULFUR_CUBE_ATTRIBUTE_MODIFIER_OPERATIONS).toBe(
          sulfurCubeModule.SULFUR_CUBE_ATTRIBUTE_MODIFIER_OPERATIONS,
        );
        expect(kernel.SULFUR_CUBE_BLOCK_TAGS).toBe(
          sulfurCubeModule.SULFUR_CUBE_BLOCK_TAGS,
        );
        expect(kernel.SULFUR_CUBE_COMPONENTS).toBe(
          sulfurCubeModule.SULFUR_CUBE_COMPONENTS,
        );
        expect(kernel.SULFUR_CUBE_DAMAGE_TYPES).toBe(
          sulfurCubeModule.SULFUR_CUBE_DAMAGE_TYPES,
        );
        expect(kernel.SULFUR_CUBE_DAMAGE_TYPE_TAGS).toBe(
          sulfurCubeModule.SULFUR_CUBE_DAMAGE_TYPE_TAGS,
        );
        expect(kernel.SULFUR_CUBE_ENTITY_TAGS).toBe(
          sulfurCubeModule.SULFUR_CUBE_ENTITY_TAGS,
        );
        expect(kernel.SULFUR_CUBE_GAME_EVENTS).toBe(
          sulfurCubeModule.SULFUR_CUBE_GAME_EVENTS,
        );
        expect(kernel.SULFUR_CUBE_ITEM_TAGS).toBe(
          sulfurCubeModule.SULFUR_CUBE_ITEM_TAGS,
        );
        expect(kernel.SULFUR_CUBE_PARTICLES).toBe(
          sulfurCubeModule.SULFUR_CUBE_PARTICLES,
        );
        expect(kernel.sulfurCubeArchetype).toBe(
          sulfurCubeModule.sulfurCubeArchetype,
        );
        expect(kernel.sulfurCubeArchetypeFromUnknown).toBe(
          sulfurCubeModule.sulfurCubeArchetypeFromUnknown,
        );
        expect(kernel.isSulfurCubeArchetype).toBe(
          sulfurCubeModule.isSulfurCubeArchetype,
        );
        expect(kernel.isSulfurCubeArchetypeOptions).toBe(
          sulfurCubeModule.isSulfurCubeArchetypeOptions,
        );
        expect(kernel.sulfurCubeArchetypeDataPackLayer).toBe(
          sulfurCubeRegistryModule.sulfurCubeArchetypeDataPackLayer,
        );
        expect(kernel.sulfurCubeArchetypeDataPackLayerFromUnknown).toBe(
          sulfurCubeRegistryModule.sulfurCubeArchetypeDataPackLayerFromUnknown,
        );
        expect(kernel.selectSulfurCubeArchetypes).toBe(
          sulfurCubeRegistryModule.selectSulfurCubeArchetypes,
        );
        expect(kernel.sulfurCubeArchetypeDataPath).toBe(
          sulfurCubeRegistryModule.sulfurCubeArchetypeDataPath,
        );
        expect(kernel.VANILLA_BREWING_RECIPES).toBe(
          brewingModule.VANILLA_BREWING_RECIPES,
        );
        expect(kernel.FLUID_BLOCK_IDS).toBe(fluidModule.FLUID_BLOCK_IDS);
        expect(kernel.FLUID_MIX_BLOCK_IDS).toBe(
          fluidModule.FLUID_MIX_BLOCK_IDS,
        );
        expect(kernel.blockIdOfFluidKind).toBe(fluidModule.blockIdOfFluidKind);
        expect(kernel.fluidKindOfBlockId).toBe(fluidModule.fluidKindOfBlockId);
        expect(kernel.FOOD_DEFINITION_BY_ITEM).toBe(
          foodModule.FOOD_DEFINITION_BY_ITEM,
        );
        expect(kernel.VANILLA_FOOD_DEFINITIONS).toBe(
          foodModule.VANILLA_FOOD_DEFINITIONS,
        );
        expect(kernel.foodDefinitionOf).toBe(foodModule.foodDefinitionOf);
        expect(kernel.CONSUMABLE_ANIMATIONS).toBe(
          consumableModule.CONSUMABLE_ANIMATIONS,
        );
        expect(kernel.DEFAULT_CONSUMABLE_COMPONENT).toBe(
          consumableModule.DEFAULT_CONSUMABLE_COMPONENT,
        );
        expect(kernel.consumableApplyEffects).toBe(
          consumableModule.consumableApplyEffects,
        );
        expect(kernel.consumableClearAllEffects).toBe(
          consumableModule.consumableClearAllEffects,
        );
        expect(kernel.consumableComponent).toBe(
          consumableModule.consumableComponent,
        );
        expect(kernel.foodComponentOf).toBe(consumableModule.foodComponentOf);
        expect(kernel.consumableComponentOf).toBe(
          consumableModule.consumableComponentOf,
        );
        expect(kernel.consumablePlaySound).toBe(
          consumableModule.consumablePlaySound,
        );
        expect(kernel.consumableRemoveEffects).toBe(
          consumableModule.consumableRemoveEffects,
        );
        expect(kernel.consumableStatusEffect).toBe(
          consumableModule.consumableStatusEffect,
        );
        expect(kernel.consumableTeleportRandomly).toBe(
          consumableModule.consumableTeleportRandomly,
        );
        expect(kernel.useRemainderComponentOf).toBe(
          consumableModule.useRemainderComponentOf,
        );
        expect(kernel.itemUseComponentsOf).toBe(
          consumableModule.itemUseComponentsOf,
        );
        expect(kernel.isConsumableComponent).toBe(
          consumableModule.isConsumableComponent,
        );
        expect(kernel.isConsumableEffect).toBe(
          consumableModule.isConsumableEffect,
        );
        expect(kernel.isConsumableStatusEffect).toBe(
          consumableModule.isConsumableStatusEffect,
        );
        expect(kernel.isFoodComponent).toBe(consumableModule.isFoodComponent);
        expect(kernel.isItemUseComponents).toBe(
          consumableModule.isItemUseComponents,
        );
        expect(kernel.isUseRemainderComponent).toBe(
          consumableModule.isUseRemainderComponent,
        );
        expect(kernel.useCooldownComponent).toBe(
          useCooldownModule.useCooldownComponent,
        );
        expect(kernel.cooldownExpiresAt).toBe(
          useCooldownModule.cooldownExpiresAt,
        );
        expect(kernel.isCooldownActive).toBe(
          useCooldownModule.isCooldownActive,
        );
        expect(kernel.isUseCooldownComponent).toBe(
          useCooldownModule.isUseCooldownComponent,
        );
        expect(kernel.REDSTONE_BLOCK_IDS).toBe(
          redstoneModule.REDSTONE_BLOCK_IDS,
        );
        expect(kernel.MIN_PORTAL_WIDTH).toBe(portalModule.MIN_PORTAL_WIDTH);
        expect(kernel.MAX_PORTAL_WIDTH).toBe(portalModule.MAX_PORTAL_WIDTH);
        expect(kernel.MIN_PORTAL_HEIGHT).toBe(portalModule.MIN_PORTAL_HEIGHT);
        expect(kernel.MAX_PORTAL_HEIGHT).toBe(portalModule.MAX_PORTAL_HEIGHT);
        expect(kernel).not.toHaveProperty("resistsExplosion");
        expect(explosionModule).not.toHaveProperty("resistsExplosion");
        expect(kernel.DEFAULT_EXPLOSION_LIMITS).toBe(
          explosionModule.DEFAULT_EXPLOSION_LIMITS,
        );
        for (const itemType of PUBLIC_ITEM_TYPES) {
          expect(kernel.isItemType(itemType)).toBe(true);
        }
      }),
    ));

  it("re-exports W1 contract types from the package root", () => {
    expectTypeOf<kernel.KernelGameModule<never, never, never>>()
      .toMatchTypeOf<kernel.GameModule<never, never, never>>();
    expectTypeOf<kernel.SaveSliceId>().toEqualTypeOf<
      import("../src/domain/module-contracts/module-contracts.js").SaveSliceId
    >();
    expectTypeOf<kernel.DomainEvent>().toEqualTypeOf<
      import("../src/domain/event/domain-event.js").DomainEvent
    >();
    expectTypeOf<kernel.DomainEventAchievementId>().toEqualTypeOf<
      import("../src/domain/event/domain-event.js").AchievementId
    >();
    expectTypeOf<kernel.DomainEventAchievementId>().toEqualTypeOf<
      import("../src/domain/text/statistics-data.js").AchievementId
    >();
    expect(kernel.ACHIEVEMENT_IDS).toHaveLength(126);
    expect(kernel.ACHIEVEMENT_IDS).not.toContain(
      "minecraft:story/obtain_obsidian",
    );
    expectTypeOf<kernel.DamageCause>().toEqualTypeOf<
      import("../src/domain/event/event-primitives.js").DamageCause
    >();
    expectTypeOf<kernel.ExplosionSource>().toEqualTypeOf<
      import("../src/domain/event/event-primitives.js").ExplosionSource
    >();
    expectTypeOf<kernel.HealthAmount>().toEqualTypeOf<
      import("../src/domain/event/event-primitives.js").HealthAmount
    >();
    expectTypeOf<kernel.ExperienceAmount>().toEqualTypeOf<
      import("../src/domain/event/event-primitives.js").ExperienceAmount
    >();
    expectTypeOf<kernel.ProjectileId>().toEqualTypeOf<
      import("../src/domain/event/event-primitives.js").ProjectileId
    >();
    expectTypeOf<kernel.Velocity3>().toEqualTypeOf<
      import("../src/domain/event/event-primitives.js").Velocity3
    >();
    expectTypeOf<kernel.AngleRadians>().toEqualTypeOf<
      import("../src/domain/shared-vocabulary/shared-vocabulary.js").AngleRadians
    >();
    expectTypeOf<kernel.WorldPosition>().toEqualTypeOf<
      import("../src/domain/shared-vocabulary/shared-vocabulary.js").WorldPosition
    >();
    expectTypeOf<kernel.WorldWriteBlockEdit>().toEqualTypeOf<
      import("../src/domain/world/world-write-port.js").BlockEdit
    >();
  });

  it("supports W1 contract package subpaths", () =>
    Effect.runPromise(
      Effect.promise(async () => {
        const packageRootPath = "@nerima-games/mc-kernel";
        const eventPath = "@nerima-games/mc-kernel/domain/domain-event";
        const moduleContractsPath =
          "@nerima-games/mc-kernel/domain/module-contracts";
        const saveSlicesPath = "@nerima-games/mc-kernel/domain/save-slices";
        const sharedVocabularyPath =
          "@nerima-games/mc-kernel/domain/shared-vocabulary";
        const worldWritePortPath =
          "@nerima-games/mc-kernel/domain/world-write-port";
        const [
          packageRoot,
          event,
          moduleContracts,
          saveSlices,
          sharedVocabulary,
          worldWritePort,
        ] = await Promise.all([
          import(packageRootPath),
          import(eventPath),
          import(moduleContractsPath),
          import(saveSlicesPath),
          import(sharedVocabularyPath),
          import(worldWritePortPath),
        ]);

        expect(event.DomainEventSchema).toBe(packageRoot.DomainEventSchema);
        expect(event.DamageCauseSchema).toBe(packageRoot.DamageCauseSchema);
        expect(event.ExplosionSourceSchema).toBe(packageRoot.ExplosionSourceSchema);
        expect(event.HealthAmountSchema).toBe(packageRoot.HealthAmountSchema);
        expect(event.ExperienceAmountSchema).toBe(packageRoot.ExperienceAmountSchema);
        expect(event.ProjectileIdSchema).toBe(packageRoot.ProjectileIdSchema);
        expect(event.Velocity3Schema).toBe(packageRoot.Velocity3Schema);
        expect(moduleContracts.SaveSliceIdSchema).toBe(
          packageRoot.SaveSliceIdSchema,
        );
        expect(saveSlices.defineSaveMigration).toBe(
          packageRoot.defineSaveMigration,
        );
        expect(sharedVocabulary.BlockIdSchema).toBe(
          packageRoot.BlockIdSchema,
        );
        expect(worldWritePort.BlockEditSchema).toBe(
          packageRoot.BlockEditSchema,
        );
        expect(worldWritePort.WorldWritePort).toBe(packageRoot.WorldWritePort);
        expect(worldWritePort.validateWorldWriteBatch).toBe(
          packageRoot.validateWorldWriteBatch,
        );
      }),
    ));

  it("supports the display-name package subpath", () =>
    Effect.runPromise(
      Effect.promise(async () => {
        const packageRootPath = "@nerima-games/mc-kernel";
        const displayNamePath =
          "@nerima-games/mc-kernel/domain/display-name";
        const [packageRoot, displayName] = await Promise.all([
          import(packageRootPath),
          import(displayNamePath),
        ]);

        expect(displayName.getDisplayName).toBe(packageRoot.getDisplayName);
        expect(displayName.DisplayLanguageSchema).toBe(
          packageRoot.DisplayLanguageSchema,
        );
        expect(displayName.ITEM_DISPLAY_NAMES).toBe(
          packageRoot.ITEM_DISPLAY_NAMES,
        );
        expect(displayName.BLOCK_DISPLAY_NAMES).toBe(
          packageRoot.BLOCK_DISPLAY_NAMES,
        );
        expect(displayName.STATUS_EFFECT_DISPLAY_NAMES).toBe(
          packageRoot.STATUS_EFFECT_DISPLAY_NAMES,
        );
      }),
    ));

  it("keeps the stable block-registry import path behaviorally identical to the barrel", () =>
    Effect.runPromise(
      Effect.sync(() => {
        const blockRegistryEntry = blockRegistry.BLOCK_REGISTRY[0];
        if (blockRegistryEntry === undefined)
          throw new Error("Block registry fixture must not be empty");
        expect(blockRegistryEntry.id).toBe(blockRegistry.AIR_BLOCK_ID);
        expect(blockRegistryEntry.definition.type).toBe("air");
        const stoneId = optionValue(blockRegistry.blockIdOf("stone"));
        const stoneDefinition = resultValue(blockRegistry.resolvedBlockOfId(stoneId));

        expect(kernel.blockIdOf("stone")).toEqual(blockRegistry.blockIdOf("stone"));
        expect(kernel.isEmpty).toBe(blockRegistry.isEmpty);
        expect(kernel.enchantingPowerOfBlockId).toBe(blockRegistry.enchantingPowerOfBlockId);
        expect(resultValue(blockRegistry.enchantingPowerOfBlockId(stoneId))).toBe(0);
        expect(
          resultValue(blockRegistry.enchantingPowerOfBlockId(optionValue(blockRegistry.blockIdOf("bookshelf")))),
        ).toBe(1);
        expect(blockRegistry.isEmpty(blockRegistry.AIR_BLOCK_ID)).toBe(true);
        expect(blockRegistry.isEmpty(stoneId)).toBe(false);
        expect(resultValue(blockRegistry.blockTypeOfId(stoneId))).toBe("stone");
        expect(stoneDefinition).toBeDefined();
        expect(stoneDefinition?.type).toBe("stone");
        expect(
          resultValue(blockRegistry.capabilityOfBlockId(stoneId, "canSupportAttachments")),
        ).toBe(true);
        expect(resultValue(blockRegistry.transmitsLight(stoneId))).toBe(false);
      }),
    ));

  it("documents unknown block-id defaults on the stable block-registry import path", () =>
    Effect.runPromise(
      Effect.sync(() => {
        const unknownId = blockRegistry.BlockId(blockRegistry.BLOCK_ID_MAX);

        expect(resultValue(blockRegistry.isKnownBlockId(unknownId))).toBe(false);
        expect(resultValue(blockRegistry.dropOfBlockId(unknownId))).toBeUndefined();
        expect(resultValue(blockRegistry.opacityOfBlockId(unknownId))).toBe(
          BLOCK_PROPERTY_DEFAULTS.opacity,
        );
        expect(resultValue(blockRegistry.lightEmissionOfBlockId(unknownId))).toBe(
          BLOCK_PROPERTY_DEFAULTS.lightEmission,
        );
        expect(resultValue(blockRegistry.supportRuleOfBlockId(unknownId))).toEqual(
          BLOCK_PROPERTY_DEFAULTS.supportRule,
        );
        expect(resultValue(blockRegistry.isSupportSensitiveBlockId(unknownId))).toBe(false);
        expect(
          resultValue(blockRegistry.canBlockStaySupported(
            unknownId,
            blockRegistry.AIR_BLOCK_ID,
          )),
        ).toBe(true);
      }),
    ));

  it("makes the coordinate key type available to TypeScript callers", () =>
    Effect.runPromise(
      Effect.sync(() => {
        const key: kernel.BlockPositionKey = kernel.blockPositionKeyOf(
          kernel.blockPosition(
            kernel.BlockAxis(ORIGIN_AXIS),
            kernel.BlockAxis(ORIGIN_AXIS),
            kernel.BlockAxis(ORIGIN_AXIS),
          ),
        );

        expect(key).toBe("0,0,0");
      }),
    ));

  it("re-exports the ChunkKey type", () =>
    Effect.runPromise(
      Effect.sync(() => {
        const key: kernel.ChunkKey = kernel.chunkKeyOf(
          kernel.chunkCoord(kernel.ChunkAxis(ORIGIN_AXIS), kernel.ChunkAxis(ORIGIN_AXIS)),
        );
        expect(key).toBe("0,0");
      }),
    ));
  it("re-exports the LightLevel type", () =>
    Effect.runPromise(
      Effect.sync(() => {
        const level: kernel.LightLevel = kernel.clampLightLevel(
          kernel.LightLevelCandidate(ORIGIN_AXIS),
        );
        expect(level).toBe(0);
      }),
    ));

  it("supports strict JSON package subpaths", () =>
    Effect.runPromise(
      Effect.promise(async () => {
        const packageRootPath = "@nerima-games/mc-kernel";
        const itemComponentPatchPath =
          "@nerima-games/mc-kernel/domain/item-component-patch";
        const jsonValuePath = "@nerima-games/mc-kernel/domain/json-value";
        const recipeJsonPath = "@nerima-games/mc-kernel/domain/recipe-json";
        const recipeRegistryPath =
          "@nerima-games/mc-kernel/domain/recipe-registry";
        const [
          packageRoot,
          itemComponentPatchSubpath,
          jsonValueSubpath,
          recipeJsonSubpath,
          recipeRegistrySubpath,
        ] = await Promise.all([
          import(packageRootPath),
          import(itemComponentPatchPath),
          import(jsonValuePath),
          import(recipeJsonPath),
          import(recipeRegistryPath),
        ]);

        expect(itemComponentPatchSubpath.ItemComponentPatchKey).toBe(
          packageRoot.ItemComponentPatchKey,
        );
        expect(itemComponentPatchSubpath.isItemComponentPatch).toBe(
          packageRoot.isItemComponentPatch,
        );
        expect(itemComponentPatchSubpath.decodeItemComponentPatch).toBe(
          packageRoot.decodeItemComponentPatch,
        );
        expect(itemComponentPatchSubpath.itemComponentPatch).toBe(
          packageRoot.itemComponentPatch,
        );
        expect(itemComponentPatchSubpath.itemComponentPatchesEqual).toBe(
          packageRoot.itemComponentPatchesEqual,
        );
        expect(jsonValueSubpath.isJsonValue).toBe(packageRoot.isJsonValue);
        expect(jsonValueSubpath.jsonValueFromUnknown).toBe(
          packageRoot.jsonValueFromUnknown,
        );
        expect(jsonValueSubpath.jsonValuesEqual).toBe(
          packageRoot.jsonValuesEqual,
        );
        expect(recipeJsonSubpath.craftingRecipeFromUnknown).toBe(
          packageRoot.craftingRecipeFromUnknown,
        );
        expect(recipeJsonSubpath.craftingRecipeDataPath).toBe(
          packageRoot.craftingRecipeDataPath,
        );
        expect(recipeJsonSubpath.stonecuttingRecipeFromUnknown).toBe(
          packageRoot.stonecuttingRecipeFromUnknown,
        );
        expect(recipeJsonSubpath.smithingRecipeFromUnknown).toBe(
          packageRoot.smithingRecipeFromUnknown,
        );
        expect(recipeRegistrySubpath.recipeDataPackLayer).toBe(
          packageRoot.recipeDataPackLayer,
        );
        expect(recipeRegistrySubpath.selectRecipes).toBe(
          packageRoot.selectRecipes,
        );
      }),
    ));

  it("supports documented package subpath exports", () =>
    Effect.runPromise(
      Effect.promise(async () => {
        const packageRootPath = "@nerima-games/mc-kernel";
        const blockCapabilitiesPath =
          "@nerima-games/mc-kernel/domain/block-capabilities";
        const blockDefinitionPath =
          "@nerima-games/mc-kernel/domain/block-definition";
        const blockHarvestPath = "@nerima-games/mc-kernel/domain/block-harvest";
        const blockItemPath = "@nerima-games/mc-kernel/domain/block-item";
        const blockPropertiesPath =
          "@nerima-games/mc-kernel/domain/block-properties";
        const blockSupportPath = "@nerima-games/mc-kernel/domain/block-support";
        const blockRegistryPath =
          "@nerima-games/mc-kernel/domain/block-registry";
        const blockStatePath = "@nerima-games/mc-kernel/domain/block-state";
        const blockTypePath = "@nerima-games/mc-kernel/domain/block-type";
        const chunkPath = "@nerima-games/mc-kernel/domain/chunk";
        const cameraPath = "@nerima-games/mc-kernel/domain/camera";
        const coordinatesPath = "@nerima-games/mc-kernel/domain/coordinates";
        const dataPackRegistryPath =
          "@nerima-games/mc-kernel/domain/data-pack-registry";
        const clockPath = "@nerima-games/mc-kernel/domain/clock";
        const equipmentPath = "@nerima-games/mc-kernel/domain/equipment";
        const enchantmentPath = "@nerima-games/mc-kernel/domain/enchantment";
        const identifiersPath = "@nerima-games/mc-kernel/domain/identifiers";
        const itemComponentsPath =
          "@nerima-games/mc-kernel/domain/item-components";
        const itemComponentValuesPath =
          "@nerima-games/mc-kernel/domain/item-component-values";
        const textComponentPath =
          "@nerima-games/mc-kernel/domain/text-component";
        const itemAttributeModifiersPath =
          "@nerima-games/mc-kernel/domain/item-attribute-modifiers";
        const itemCombatPath = "@nerima-games/mc-kernel/domain/item-combat";
        const itemDefensePath = "@nerima-games/mc-kernel/domain/item-defense";
        const itemEnchantmentsPath =
          "@nerima-games/mc-kernel/domain/item-enchantments";
        const itemStackPath = "@nerima-games/mc-kernel/domain/item-stack";
        const itemRegistryPath = "@nerima-games/mc-kernel/domain/item-registry";
        const itemTypePath = "@nerima-games/mc-kernel/domain/item-type";
        const quantitiesPath = "@nerima-games/mc-kernel/domain/quantities";
        const recipePath = "@nerima-games/mc-kernel/domain/recipe";
        const dimensionPath = "@nerima-games/mc-kernel/domain/dimension";
        const entityPath = "@nerima-games/mc-kernel/domain/entity";
        const sulfurCubePath = "@nerima-games/mc-kernel/domain/sulfur-cube";
        const sulfurCubeRegistryPath =
          "@nerima-games/mc-kernel/domain/sulfur-cube-registry";
        const fluidPath = "@nerima-games/mc-kernel/domain/fluid";
        const consumablePath = "@nerima-games/mc-kernel/domain/consumable";
        const useCooldownPath = "@nerima-games/mc-kernel/domain/use-cooldown";
        const portalPath = "@nerima-games/mc-kernel/domain/portal";
        const explosionPath = "@nerima-games/mc-kernel/domain/explosion";
        const framePath = "@nerima-games/mc-kernel/domain/frame";
        const frameTimingPath = "@nerima-games/mc-kernel/domain/frame-timing";
        const toolComponentPath =
          "@nerima-games/mc-kernel/domain/tool-component";
        const weaponPath = "@nerima-games/mc-kernel/domain/weapon";
        const vehiclePath = "@nerima-games/mc-kernel/domain/vehicle";
        const weatherPath = "@nerima-games/mc-kernel/domain/weather";
        const [
          packageRoot,
          blockCapabilitiesSubpath,
          blockDefinitionSubpath,
          blockHarvestSubpath,
          blockItemSubpath,
          blockPropertiesSubpath,
          blockSupportSubpath,
          blockRegistryModule,
          blockStateModule,
          blockTypeModule,
          chunkModule,
          cameraSubpath,
          coordinatesModule,
          dataPackRegistrySubpath,
          clockSubpath,
          equipmentSubpath,
          enchantmentSubpath,
          identifiersSubpath,
          itemComponentsSubpath,
          itemComponentValuesSubpath,
          itemCombatSubpath,
          itemDefenseSubpath,
          itemStackSubpath,
          itemRegistrySubpath,
          itemTypeSubpath,
          quantitiesSubpath,
          recipeSubpath,
          dimensionSubpath,
          entitySubpath,
          sulfurCubeSubpath,
          sulfurCubeRegistrySubpath,
          fluidSubpath,
          consumableSubpath,
          useCooldownSubpath,
          portalSubpath,
          explosionSubpath,
          frameSubpath,
          frameTimingSubpath,
          toolComponentSubpath,
          weaponSubpath,
          vehicleSubpath,
          weatherSubpath,
        ] = await Promise.all([
          import(packageRootPath),
          import(blockCapabilitiesPath),
          import(blockDefinitionPath),
          import(blockHarvestPath),
          import(blockItemPath),
          import(blockPropertiesPath),
          import(blockSupportPath),
          import(blockRegistryPath),
          import(blockStatePath),
          import(blockTypePath),
          import(chunkPath),
          import(cameraPath),
          import(coordinatesPath),
          import(dataPackRegistryPath),
          import(clockPath),
          import(equipmentPath),
          import(enchantmentPath),
          import(identifiersPath),
          import(itemComponentsPath),
          import(itemComponentValuesPath),
          import(itemCombatPath),
          import(itemDefensePath),
          import(itemStackPath),
          import(itemRegistryPath),
          import(itemTypePath),
          import(quantitiesPath),
          import(recipePath),
          import(dimensionPath),
          import(entityPath),
          import(sulfurCubePath),
          import(sulfurCubeRegistryPath),
          import(fluidPath),
          import(consumablePath),
          import(useCooldownPath),
          import(portalPath),
          import(explosionPath),
          import(framePath),
          import(frameTimingPath),
          import(toolComponentPath),
          import(weaponPath),
          import(vehiclePath),
          import(weatherPath),
        ]);
        const itemAttributeModifiersSubpath = await import(
          itemAttributeModifiersPath
        );
        const itemEnchantmentsSubpath = await import(itemEnchantmentsPath);
        const textComponentSubpath = await import(textComponentPath);

        expect(blockCapabilitiesSubpath.resolveBlockCapabilities).toBe(
          packageRoot.resolveBlockCapabilities,
        );
        expect(blockCapabilitiesSubpath.capabilityOf).toBe(
          packageRoot.capabilityOf,
        );
        expect(blockCapabilitiesSubpath.BLOCK_CAPABILITY_FLAGS).toBe(
          packageRoot.BLOCK_CAPABILITY_FLAGS,
        );
        expect(blockDefinitionSubpath.resolveBlock).toBe(
          packageRoot.resolveBlock,
        );
        expect(blockDefinitionSubpath.blockCapabilitiesOf).toBe(
          packageRoot.blockCapabilitiesOf,
        );
        expect(blockHarvestSubpath.resolveDrop).toBe(packageRoot.resolveDrop);
        expect(blockHarvestSubpath.satisfiesHarvestTier).toBe(
          packageRoot.satisfiesHarvestTier,
        );
        expect(blockHarvestSubpath.BARE_HANDED).toBe(packageRoot.BARE_HANDED);
        expect(blockItemSubpath.isPlaceableItem).toBe(
          packageRoot.isPlaceableItem,
        );
        expect(blockItemSubpath.itemOfBlock).toBe(packageRoot.itemOfBlock);
        expect(blockItemSubpath.PLACEABLE_ITEM_TYPES).toBe(
          packageRoot.PLACEABLE_ITEM_TYPES,
        );
        expect(blockPropertiesSubpath.resolveBlockProperties).toBe(
          packageRoot.resolveBlockProperties,
        );
        expect(blockPropertiesSubpath.propertyOf).toBe(packageRoot.propertyOf);
        expect(blockPropertiesSubpath.BLOCK_PROPERTY_DEFAULTS).toBe(
          packageRoot.BLOCK_PROPERTY_DEFAULTS,
        );
        expect(blockSupportSubpath.satisfiesSupportRule).toBe(
          packageRoot.satisfiesSupportRule,
        );
        expect(blockSupportSubpath.isSupportSensitive).toBe(
          packageRoot.isSupportSensitive,
        );
        expect(blockSupportSubpath.NEEDS_NO_SUPPORT).toBe(
          packageRoot.NEEDS_NO_SUPPORT,
        );
        expect(blockRegistryModule.blockIdOf).toBe(packageRoot.blockIdOf);
        expect(blockRegistryModule.BLOCK_REGISTRY).toBe(
          packageRoot.BLOCK_REGISTRY,
        );
        expect(blockStateModule.BlockState).toBe(packageRoot.BlockState);
        expect(blockStateModule.blockState).toBe(packageRoot.blockState);
        expect(blockStateModule.BlockStateValuesSchema).toBe(packageRoot.BlockStateValuesSchema);
        expect(blockStateModule.BlockStateAgeSchema).toBe(packageRoot.BlockStateAgeSchema);
        expect(blockStateModule.BlockStateAxisSchema).toBe(packageRoot.BlockStateAxisSchema);
        expect(blockStateModule.BlockStateDelaySchema).toBe(packageRoot.BlockStateDelaySchema);
        expect(blockStateModule.BlockStateDistanceSchema).toBe(packageRoot.BlockStateDistanceSchema);
        expect(blockStateModule.BlockStateIntegerSchema).toBe(packageRoot.BlockStateIntegerSchema);
        expect(blockStateModule.BlockStateLayersSchema).toBe(packageRoot.BlockStateLayersSchema);
        expect(blockStateModule.BlockStateLevelSchema).toBe(packageRoot.BlockStateLevelSchema);
        expect(blockStateModule.BlockStateMoistureSchema).toBe(packageRoot.BlockStateMoistureSchema);
        expect(blockStateModule.BlockStatePowerSchema).toBe(packageRoot.BlockStatePowerSchema);
        expect(blockStateModule.BlockStateRotationSchema).toBe(packageRoot.BlockStateRotationSchema);
        expect(blockStateModule.BlockStateStageSchema).toBe(packageRoot.BlockStateStageSchema);
        expect(blockStateModule.BLOCK_STATE_TYPES).toBe(packageRoot.BLOCK_STATE_TYPES);
        expect(blockStateModule.BLOCK_STATE_MAX_USED_BITS).toBe(packageRoot.BLOCK_STATE_MAX_USED_BITS);
        expect(blockStateModule.encodeBlockState).toBe(packageRoot.encodeBlockState);
        expect(blockStateModule.decodeBlockState).toBe(packageRoot.decodeBlockState);
        expect(blockTypeModule.BLOCK_TYPES).toBe(packageRoot.BLOCK_TYPES);
        expect(blockTypeModule.isBlockType).toBe(packageRoot.isBlockType);
        expect(chunkModule.encodeChunk).toBe(packageRoot.encodeChunk);
        expect(chunkModule.decodeChunk).toBe(packageRoot.decodeChunk);
        expect(chunkModule.EncodedChunk).toBe(packageRoot.EncodedChunk);
        expect(chunkModule.CHUNK_CODEC_VERSION).toBe(
          packageRoot.CHUNK_CODEC_VERSION,
        );
        expect(chunkModule.ChunkBlocks).toBe(packageRoot.ChunkBlocks);
        expect(chunkModule.MAX_CHUNK_HEIGHT).toBe(packageRoot.MAX_CHUNK_HEIGHT);
        expect(chunkModule.chunkBlockCount).toBe(packageRoot.chunkBlockCount);
        expect(cameraSubpath.snapshotAgeSecs).toBe(packageRoot.snapshotAgeSecs);
        expect(coordinatesModule.blockPosition).toBe(packageRoot.blockPosition);
        expect(coordinatesModule.chunkCoord).toBe(packageRoot.chunkCoord);
        expect(coordinatesModule.aabb).toBe(packageRoot.aabb);
        expect(dataPackRegistrySubpath.DataPackFormat).toBe(
          packageRoot.DataPackFormat,
        );
        expect(dataPackRegistrySubpath.DataPackPriority).toBe(
          packageRoot.DataPackPriority,
        );
        expect(dataPackRegistrySubpath.dataPackLayer).toBe(
          packageRoot.dataPackLayer,
        );
        expect(dataPackRegistrySubpath.dataPackLayerFromUnknown).toBe(
          packageRoot.dataPackLayerFromUnknown,
        );
        expect(dataPackRegistrySubpath.dataPackLayerFromUnknownWithId).toBe(
          packageRoot.dataPackLayerFromUnknownWithId,
        );
        expect(dataPackRegistrySubpath.mapDataPackLayer).toBe(
          packageRoot.mapDataPackLayer,
        );
        expect(dataPackRegistrySubpath.selectDataPackRegistry).toBe(
          packageRoot.selectDataPackRegistry,
        );
        expect(dataPackRegistrySubpath.dataPackIdCollisions).toBe(
          packageRoot.dataPackIdCollisions,
        );
        expect(dataPackRegistrySubpath.selectDataPackRegistryChecked).toBe(
          packageRoot.selectDataPackRegistryChecked,
        );
        expect(dataPackRegistrySubpath.dataPackResourcePath).toBe(
          packageRoot.dataPackResourcePath,
        );
        expect(clockSubpath.ClockPort).toBe(packageRoot.ClockPort);
        expect(clockSubpath.fixedClock).toBe(packageRoot.fixedClock);
        expect(clockSubpath.FixedClockLayer).toBe(packageRoot.FixedClockLayer);
        expect(equipmentSubpath.EQUIPMENT_CATALOG).toBe(
          packageRoot.EQUIPMENT_CATALOG,
        );
        expect(equipmentSubpath.ITEM_DURABILITY_CATALOG).toBe(
          packageRoot.ITEM_DURABILITY_CATALOG,
        );
        expect(equipmentSubpath.itemDurabilityDefinitionFor).toBe(
          packageRoot.itemDurabilityDefinitionFor,
        );
        expect(enchantmentSubpath.SUPPORTED_VANILLA_ENCHANTMENT_IDS).toBe(
          packageRoot.SUPPORTED_VANILLA_ENCHANTMENT_IDS,
        );
        expect(identifiersSubpath.WorldId).toBe(packageRoot.WorldId);
        expect(identifiersSubpath.StageId).toBe(packageRoot.StageId);
        expect(identifiersSubpath.TagLocation).toBe(packageRoot.TagLocation);
        expect(itemComponentsSubpath.ITEM_COMPONENT_IDS).toBe(
          packageRoot.ITEM_COMPONENT_IDS,
        );
        expect(itemComponentsSubpath.ITEM_RARITIES).toBe(
          packageRoot.ITEM_RARITIES,
        );
        expect(itemComponentsSubpath.ITEMS_WITH_SINGLE_STACK_LIMIT).toBe(
          packageRoot.ITEMS_WITH_SINGLE_STACK_LIMIT,
        );
        expect(itemComponentsSubpath.ITEMS_WITH_SIXTEEN_STACK_LIMIT).toBe(
          packageRoot.ITEMS_WITH_SIXTEEN_STACK_LIMIT,
        );
        expect(itemComponentsSubpath.ITEM_TOOL_COMPONENTS).toBe(
          packageRoot.ITEM_TOOL_COMPONENTS,
        );
        expect(itemComponentsSubpath.itemComponentStackLimitOf).toBe(
          packageRoot.itemComponentStackLimitOf,
        );
        expect(itemComponentsSubpath.itemComponents).toBe(
          packageRoot.itemComponents,
        );
        expect(itemComponentsSubpath.itemToolComponentOf).toBe(
          packageRoot.itemToolComponentOf,
        );
        expect(itemComponentsSubpath.isItemComponents).toBe(
          packageRoot.isItemComponents,
        );
        expect(textComponentSubpath.textComponent).toBe(
          packageRoot.textComponent,
        );
        expect(textComponentSubpath.isTextComponent).toBe(
          packageRoot.isTextComponent,
        );
        expect(itemComponentValuesSubpath.DYE_COLORS).toBe(
          packageRoot.DYE_COLORS,
        );
        expect(itemComponentValuesSubpath.EQUIPPABLE_SLOTS).toBe(
          packageRoot.EQUIPPABLE_SLOTS,
        );
        expect(itemComponentValuesSubpath.potionDurationScaleComponent).toBe(
          packageRoot.potionDurationScaleComponent,
        );
        expect(itemComponentValuesSubpath.additionalTradeCostComponent).toBe(
          packageRoot.additionalTradeCostComponent,
        );
        expect(itemComponentValuesSubpath.breakSoundComponent).toBe(
          packageRoot.breakSoundComponent,
        );
        expect(itemComponentValuesSubpath.customDataComponent).toBe(
          packageRoot.customDataComponent,
        );
        expect(itemComponentValuesSubpath.providesBannerPatternsComponent).toBe(
          packageRoot.providesBannerPatternsComponent,
        );
        expect(itemComponentValuesSubpath.providesTrimMaterialComponent).toBe(
          packageRoot.providesTrimMaterialComponent,
        );
        expect(itemComponentValuesSubpath.dyeComponent).toBe(
          packageRoot.dyeComponent,
        );
        expect(itemComponentValuesSubpath.dyedColorComponent).toBe(
          packageRoot.dyedColorComponent,
        );
        expect(itemComponentValuesSubpath.customModelDataComponent).toBe(
          packageRoot.customModelDataComponent,
        );
        expect(itemComponentValuesSubpath.mapIdComponent).toBe(
          packageRoot.mapIdComponent,
        );
        expect(itemComponentValuesSubpath.blockStateComponent).toBe(
          packageRoot.blockStateComponent,
        );
        expect(itemComponentValuesSubpath.instrumentComponent).toBe(
          packageRoot.instrumentComponent,
        );
        expect(itemComponentValuesSubpath.noteBlockSoundComponent).toBe(
          packageRoot.noteBlockSoundComponent,
        );
        expect(itemComponentValuesSubpath.recipesComponent).toBe(
          packageRoot.recipesComponent,
        );
        expect(itemComponentValuesSubpath.lockComponent).toBe(
          packageRoot.lockComponent,
        );
        expect(itemComponentValuesSubpath.tooltipStyleComponent).toBe(
          packageRoot.tooltipStyleComponent,
        );
        expect(itemComponentValuesSubpath.baseColorComponent).toBe(
          packageRoot.baseColorComponent,
        );
        expect(itemComponentValuesSubpath.equippableComponent).toBe(
          packageRoot.equippableComponent,
        );
        expect(itemComponentValuesSubpath.gliderComponent).toBe(
          packageRoot.gliderComponent,
        );
        expect(itemComponentValuesSubpath.deathProtectionComponent).toBe(
          packageRoot.deathProtectionComponent,
        );
        expect(itemComponentValuesSubpath.repairableComponent).toBe(
          packageRoot.repairableComponent,
        );
        expect(itemComponentValuesSubpath.enchantableComponent).toBe(
          packageRoot.enchantableComponent,
        );
        expect(itemComponentValuesSubpath.jukeboxPlayableComponent).toBe(
          packageRoot.jukeboxPlayableComponent,
        );
        expect(itemComponentValuesSubpath.ominousBottleAmplifierComponent).toBe(
          packageRoot.ominousBottleAmplifierComponent,
        );
        expect(itemComponentValuesSubpath.paintingVariantComponent).toBe(
          packageRoot.paintingVariantComponent,
        );
        expect(itemComponentValuesSubpath.sulfurCubeContentComponent).toBe(
          packageRoot.sulfurCubeContentComponent,
        );
        expect(itemComponentValuesSubpath.tooltipDisplayComponent).toBe(
          packageRoot.tooltipDisplayComponent,
        );
        expect(itemComponentValuesSubpath.isPotionDurationScaleComponent).toBe(
          packageRoot.isPotionDurationScaleComponent,
        );
        expect(itemComponentValuesSubpath.isAdditionalTradeCostComponent).toBe(
          packageRoot.isAdditionalTradeCostComponent,
        );
        expect(itemComponentValuesSubpath.isBreakSoundComponent).toBe(
          packageRoot.isBreakSoundComponent,
        );
        expect(
          itemComponentValuesSubpath.isProvidesBannerPatternsComponent,
        ).toBe(packageRoot.isProvidesBannerPatternsComponent);
        expect(itemComponentValuesSubpath.isProvidesTrimMaterialComponent).toBe(
          packageRoot.isProvidesTrimMaterialComponent,
        );
        expect(itemComponentValuesSubpath.isDyeComponent).toBe(
          packageRoot.isDyeComponent,
        );
        expect(itemComponentValuesSubpath.isDyedColorComponent).toBe(
          packageRoot.isDyedColorComponent,
        );
        expect(itemComponentValuesSubpath.isCustomModelDataOptions).toBe(
          packageRoot.isCustomModelDataOptions,
        );
        expect(itemComponentValuesSubpath.isCustomModelDataComponent).toBe(
          packageRoot.isCustomModelDataComponent,
        );
        expect(itemComponentValuesSubpath.isMapIdComponent).toBe(
          packageRoot.isMapIdComponent,
        );
        expect(itemComponentValuesSubpath.isBlockStateComponent).toBe(
          packageRoot.isBlockStateComponent,
        );
        expect(itemComponentValuesSubpath.isInstrumentComponent).toBe(
          packageRoot.isInstrumentComponent,
        );
        expect(itemComponentValuesSubpath.isNoteBlockSoundComponent).toBe(
          packageRoot.isNoteBlockSoundComponent,
        );
        expect(itemComponentValuesSubpath.isRecipesComponent).toBe(
          packageRoot.isRecipesComponent,
        );
        expect(itemComponentValuesSubpath.isLockComponent).toBe(
          packageRoot.isLockComponent,
        );
        expect(itemComponentValuesSubpath.isTooltipStyleComponent).toBe(
          packageRoot.isTooltipStyleComponent,
        );
        expect(itemComponentValuesSubpath.isBaseColorComponent).toBe(
          packageRoot.isBaseColorComponent,
        );
        expect(itemComponentValuesSubpath.isResourceLocationProvider).toBe(
          packageRoot.isResourceLocationProvider,
        );
        expect(itemComponentValuesSubpath.isEquippableOptions).toBe(
          packageRoot.isEquippableOptions,
        );
        expect(itemComponentValuesSubpath.isEquippableComponent).toBe(
          packageRoot.isEquippableComponent,
        );
        expect(itemComponentValuesSubpath.isGliderComponent).toBe(
          packageRoot.isGliderComponent,
        );
        expect(itemComponentValuesSubpath.isDeathProtectionOptions).toBe(
          packageRoot.isDeathProtectionOptions,
        );
        expect(itemComponentValuesSubpath.isDeathProtectionComponent).toBe(
          packageRoot.isDeathProtectionComponent,
        );
        expect(itemComponentValuesSubpath.isRepairableComponent).toBe(
          packageRoot.isRepairableComponent,
        );
        expect(itemComponentValuesSubpath.isEnchantableValue).toBe(
          packageRoot.isEnchantableValue,
        );
        expect(itemComponentValuesSubpath.isEnchantableComponent).toBe(
          packageRoot.isEnchantableComponent,
        );
        expect(itemComponentValuesSubpath.isJukeboxPlayableComponent).toBe(
          packageRoot.isJukeboxPlayableComponent,
        );
        expect(
          itemComponentValuesSubpath.isOminousBottleAmplifierComponent,
        ).toBe(packageRoot.isOminousBottleAmplifierComponent);
        expect(itemComponentValuesSubpath.isPaintingVariantComponent).toBe(
          packageRoot.isPaintingVariantComponent,
        );
        expect(itemComponentValuesSubpath.isSulfurCubeContentOptions).toBe(
          packageRoot.isSulfurCubeContentOptions,
        );
        expect(itemComponentValuesSubpath.isSulfurCubeContentComponent).toBe(
          packageRoot.isSulfurCubeContentComponent,
        );
        expect(itemComponentValuesSubpath.isTooltipDisplayComponent).toBe(
          packageRoot.isTooltipDisplayComponent,
        );
        expect(
          itemAttributeModifiersSubpath.ATTRIBUTE_MODIFIER_OPERATIONS,
        ).toBe(packageRoot.ATTRIBUTE_MODIFIER_OPERATIONS);
        expect(itemAttributeModifiersSubpath.ATTRIBUTE_MODIFIER_SLOTS).toBe(
          packageRoot.ATTRIBUTE_MODIFIER_SLOTS,
        );
        expect(itemAttributeModifiersSubpath.attributeModifierDisplay).toBe(
          packageRoot.attributeModifierDisplay,
        );
        expect(itemAttributeModifiersSubpath.attributeModifier).toBe(
          packageRoot.attributeModifier,
        );
        expect(itemAttributeModifiersSubpath.attributeModifiersComponent).toBe(
          packageRoot.attributeModifiersComponent,
        );
        expect(itemAttributeModifiersSubpath.isAttributeModifierDisplay).toBe(
          packageRoot.isAttributeModifierDisplay,
        );
        expect(itemAttributeModifiersSubpath.isAttributeModifier).toBe(
          packageRoot.isAttributeModifier,
        );
        expect(
          itemAttributeModifiersSubpath.isAttributeModifiersComponent,
        ).toBe(packageRoot.isAttributeModifiersComponent);
        expect(itemCombatSubpath.SWING_ANIMATION_TYPES).toBe(
          packageRoot.SWING_ANIMATION_TYPES,
        );
        expect(itemCombatSubpath.useEffectsComponent).toBe(
          packageRoot.useEffectsComponent,
        );
        expect(itemCombatSubpath.minimumAttackChargeComponent).toBe(
          packageRoot.minimumAttackChargeComponent,
        );
        expect(itemCombatSubpath.damageTypeComponent).toBe(
          packageRoot.damageTypeComponent,
        );
        expect(itemCombatSubpath.swingAnimationComponent).toBe(
          packageRoot.swingAnimationComponent,
        );
        expect(itemCombatSubpath.attackRangeComponent).toBe(
          packageRoot.attackRangeComponent,
        );
        expect(itemCombatSubpath.isUseEffectsComponent).toBe(
          packageRoot.isUseEffectsComponent,
        );
        expect(itemCombatSubpath.isMinimumAttackChargeComponent).toBe(
          packageRoot.isMinimumAttackChargeComponent,
        );
        expect(itemCombatSubpath.isDamageTypeComponent).toBe(
          packageRoot.isDamageTypeComponent,
        );
        expect(itemCombatSubpath.isSwingAnimationComponent).toBe(
          packageRoot.isSwingAnimationComponent,
        );
        expect(itemCombatSubpath.isAttackRangeComponent).toBe(
          packageRoot.isAttackRangeComponent,
        );
        expect(itemDefenseSubpath.blocksAttacksComponent).toBe(
          packageRoot.blocksAttacksComponent,
        );
        expect(itemDefenseSubpath.damageResistantComponent).toBe(
          packageRoot.damageResistantComponent,
        );
        expect(itemDefenseSubpath.isBlocksAttacksComponent).toBe(
          packageRoot.isBlocksAttacksComponent,
        );
        expect(itemDefenseSubpath.isDamageReductionRule).toBe(
          packageRoot.isDamageReductionRule,
        );
        expect(itemDefenseSubpath.isDamageResistantComponent).toBe(
          packageRoot.isDamageResistantComponent,
        );
        expect(itemDefenseSubpath.isItemDamageRule).toBe(
          packageRoot.isItemDamageRule,
        );
        expect(itemEnchantmentsSubpath.enchantmentsComponent).toBe(
          packageRoot.enchantmentsComponent,
        );
        expect(itemEnchantmentsSubpath.storedEnchantmentsComponent).toBe(
          packageRoot.storedEnchantmentsComponent,
        );
        expect(itemEnchantmentsSubpath.isEnchantmentLevelMap).toBe(
          packageRoot.isEnchantmentLevelMap,
        );
        expect(itemEnchantmentsSubpath.isEnchantmentsComponent).toBe(
          packageRoot.isEnchantmentsComponent,
        );
        expect(itemEnchantmentsSubpath.isStoredEnchantmentsComponent).toBe(
          packageRoot.isStoredEnchantmentsComponent,
        );
        expect(itemStackSubpath.itemStack).toBe(packageRoot.itemStack);
        expect(itemStackSubpath.isItemStack).toBe(packageRoot.isItemStack);
        expect(itemStackSubpath.splitItemStack).toBe(
          packageRoot.splitItemStack,
        );
        expect(itemStackSubpath.mergeItemStacks).toBe(
          packageRoot.mergeItemStacks,
        );
        expect(itemStackSubpath.itemStacksCanMerge).toBe(
          packageRoot.itemStacksCanMerge,
        );
        expect(itemRegistrySubpath.ITEM_REGISTRY).toBe(
          packageRoot.ITEM_REGISTRY,
        );
        expect(itemRegistrySubpath.itemIdOf).toBe(packageRoot.itemIdOf);
        expect(itemRegistrySubpath.encodeItemId).toBe(packageRoot.encodeItemId);
        expect(itemTypeSubpath.ITEM_TYPES).toBe(packageRoot.ITEM_TYPES);
        expect(itemTypeSubpath.isItemType).toBe(packageRoot.isItemType);
        expect(quantitiesSubpath.MAX_STACK_COUNT).toBe(
          packageRoot.MAX_STACK_COUNT,
        );
        expect(quantitiesSubpath.StackCount).toBe(packageRoot.StackCount);
        expect(quantitiesSubpath.MaxStackSize).toBe(packageRoot.MaxStackSize);
        expect(quantitiesSubpath.MaxDamage).toBe(packageRoot.MaxDamage);
        expect(quantitiesSubpath.ItemDamage).toBe(packageRoot.ItemDamage);
        expect(quantitiesSubpath.RepairCost).toBe(packageRoot.RepairCost);
        expect(quantitiesSubpath.WeaponDisableBlockingSeconds).toBe(
          packageRoot.WeaponDisableBlockingSeconds,
        );
        expect(quantitiesSubpath.PotionDurationScale).toBe(
          packageRoot.PotionDurationScale,
        );
        expect(quantitiesSubpath.AdditionalTradeCost).toBe(
          packageRoot.AdditionalTradeCost,
        );
        expect(quantitiesSubpath.MapId).toBe(packageRoot.MapId);
        expect(quantitiesSubpath.EnchantmentLevel).toBe(
          packageRoot.EnchantmentLevel,
        );
        expect(quantitiesSubpath.AttributeModifierAmount).toBe(
          packageRoot.AttributeModifierAmount,
        );
        expect(quantitiesSubpath.Bounciness).toBe(packageRoot.Bounciness);
        expect(quantitiesSubpath.EntityPhysicsModifier).toBe(
          packageRoot.EntityPhysicsModifier,
        );
        expect(quantitiesSubpath.EntityVisibilityDistance).toBe(
          packageRoot.EntityVisibilityDistance,
        );
        expect(quantitiesSubpath.KnockbackResistance).toBe(
          packageRoot.KnockbackResistance,
        );
        expect(quantitiesSubpath.DeltaTimeSecs).toBe(packageRoot.DeltaTimeSecs);
        expect(quantitiesSubpath.FixedDurationSecs).toBe(
          packageRoot.FixedDurationSecs,
        );
        expect(quantitiesSubpath.SimulationTick).toBe(
          packageRoot.SimulationTick,
        );
        expect(quantitiesSubpath.InterpolationFraction).toBe(
          packageRoot.InterpolationFraction,
        );
        expect(quantitiesSubpath.SessionEpoch).toBe(packageRoot.SessionEpoch);
        expect(quantitiesSubpath.NonNegativeTickCount).toBe(
          packageRoot.NonNegativeTickCount,
        );
        expect(quantitiesSubpath.PositiveTickCount).toBe(
          packageRoot.PositiveTickCount,
        );
        expect(quantitiesSubpath.CooldownSeconds).toBe(
          packageRoot.CooldownSeconds,
        );
        expect(quantitiesSubpath.ConsumeSeconds).toBe(
          packageRoot.ConsumeSeconds,
        );
        expect(recipeSubpath.VANILLA_CRAFTING_RECIPES).toBe(
          packageRoot.VANILLA_CRAFTING_RECIPES,
        );
        expect(dimensionSubpath.DIMENSIONS).toBe(packageRoot.DIMENSIONS);
        expect(dimensionSubpath.isDimension).toBe(packageRoot.isDimension);
        expect(entitySubpath.EntityId).toBe(packageRoot.EntityId);
        expect(entitySubpath.EntityKind).toBe(packageRoot.EntityKind);
        expect(entitySubpath.mintEntityId).toBe(packageRoot.mintEntityId);
        expect(entitySubpath.ENTITY_ATTRIBUTE_DEFINITIONS).toBe(
          packageRoot.ENTITY_ATTRIBUTE_DEFINITIONS,
        );
        expect(entitySubpath.ENTITY_ATTRIBUTE_NAMES).toBe(
          packageRoot.ENTITY_ATTRIBUTE_NAMES,
        );
        expect(entitySubpath.DEFAULT_ENTITY_ATTRIBUTES).toBe(
          packageRoot.DEFAULT_ENTITY_ATTRIBUTES,
        );
        expect(entitySubpath.entityAttributes).toBe(
          packageRoot.entityAttributes,
        );
        expect(entitySubpath.entityAttributeDefinitionOf).toBe(
          packageRoot.entityAttributeDefinitionOf,
        );
        expect(entitySubpath.effectiveBounciness).toBe(
          packageRoot.effectiveBounciness,
        );
        expect(entitySubpath.isEntityAttributeOptions).toBe(
          packageRoot.isEntityAttributeOptions,
        );
        expect(entitySubpath.isEntityAttributes).toBe(
          packageRoot.isEntityAttributes,
        );
        expect(sulfurCubeSubpath.SULFUR_CUBE_ARCHETYPE_REGISTRY).toBe(
          packageRoot.SULFUR_CUBE_ARCHETYPE_REGISTRY,
        );
        expect(
          sulfurCubeSubpath.SULFUR_CUBE_ATTRIBUTE_MODIFIER_OPERATIONS,
        ).toBe(packageRoot.SULFUR_CUBE_ATTRIBUTE_MODIFIER_OPERATIONS);
        expect(sulfurCubeSubpath.SULFUR_CUBE_BLOCK_TAGS).toBe(
          packageRoot.SULFUR_CUBE_BLOCK_TAGS,
        );
        expect(sulfurCubeSubpath.SULFUR_CUBE_COMPONENTS).toBe(
          packageRoot.SULFUR_CUBE_COMPONENTS,
        );
        expect(sulfurCubeSubpath.SULFUR_CUBE_DAMAGE_TYPES).toBe(
          packageRoot.SULFUR_CUBE_DAMAGE_TYPES,
        );
        expect(sulfurCubeSubpath.SULFUR_CUBE_DAMAGE_TYPE_TAGS).toBe(
          packageRoot.SULFUR_CUBE_DAMAGE_TYPE_TAGS,
        );
        expect(sulfurCubeSubpath.SULFUR_CUBE_ENTITY_TAGS).toBe(
          packageRoot.SULFUR_CUBE_ENTITY_TAGS,
        );
        expect(sulfurCubeSubpath.SULFUR_CUBE_GAME_EVENTS).toBe(
          packageRoot.SULFUR_CUBE_GAME_EVENTS,
        );
        expect(sulfurCubeSubpath.SULFUR_CUBE_ITEM_TAGS).toBe(
          packageRoot.SULFUR_CUBE_ITEM_TAGS,
        );
        expect(sulfurCubeSubpath.SULFUR_CUBE_PARTICLES).toBe(
          packageRoot.SULFUR_CUBE_PARTICLES,
        );
        expect(sulfurCubeSubpath.sulfurCubeArchetype).toBe(
          packageRoot.sulfurCubeArchetype,
        );
        expect(sulfurCubeSubpath.sulfurCubeArchetypeFromUnknown).toBe(
          packageRoot.sulfurCubeArchetypeFromUnknown,
        );
        expect(sulfurCubeSubpath.isSulfurCubeArchetype).toBe(
          packageRoot.isSulfurCubeArchetype,
        );
        expect(sulfurCubeSubpath.isSulfurCubeArchetypeOptions).toBe(
          packageRoot.isSulfurCubeArchetypeOptions,
        );
        expect(sulfurCubeRegistrySubpath.sulfurCubeArchetypeDataPackLayer).toBe(
          packageRoot.sulfurCubeArchetypeDataPackLayer,
        );
        expect(
          sulfurCubeRegistrySubpath.sulfurCubeArchetypeDataPackLayerFromUnknown,
        ).toBe(packageRoot.sulfurCubeArchetypeDataPackLayerFromUnknown);
        expect(sulfurCubeRegistrySubpath.selectSulfurCubeArchetypes).toBe(
          packageRoot.selectSulfurCubeArchetypes,
        );
        expect(sulfurCubeRegistrySubpath.sulfurCubeArchetypeDataPath).toBe(
          packageRoot.sulfurCubeArchetypeDataPath,
        );
        expect(fluidSubpath.FLUID_BLOCK_IDS).toBe(packageRoot.FLUID_BLOCK_IDS);
        expect(consumableSubpath.CONSUMABLE_ANIMATIONS).toBe(
          packageRoot.CONSUMABLE_ANIMATIONS,
        );
        expect(consumableSubpath.DEFAULT_CONSUMABLE_COMPONENT).toBe(
          packageRoot.DEFAULT_CONSUMABLE_COMPONENT,
        );
        expect(consumableSubpath.consumableApplyEffects).toBe(
          packageRoot.consumableApplyEffects,
        );
        expect(consumableSubpath.consumableClearAllEffects).toBe(
          packageRoot.consumableClearAllEffects,
        );
        expect(consumableSubpath.consumableComponent).toBe(
          packageRoot.consumableComponent,
        );
        expect(consumableSubpath.foodComponentOf).toBe(
          packageRoot.foodComponentOf,
        );
        expect(consumableSubpath.consumableComponentOf).toBe(
          packageRoot.consumableComponentOf,
        );
        expect(consumableSubpath.consumablePlaySound).toBe(
          packageRoot.consumablePlaySound,
        );
        expect(consumableSubpath.consumableRemoveEffects).toBe(
          packageRoot.consumableRemoveEffects,
        );
        expect(consumableSubpath.consumableStatusEffect).toBe(
          packageRoot.consumableStatusEffect,
        );
        expect(consumableSubpath.consumableTeleportRandomly).toBe(
          packageRoot.consumableTeleportRandomly,
        );
        expect(consumableSubpath.useRemainderComponentOf).toBe(
          packageRoot.useRemainderComponentOf,
        );
        expect(consumableSubpath.itemUseComponentsOf).toBe(
          packageRoot.itemUseComponentsOf,
        );
        expect(consumableSubpath.isConsumableComponent).toBe(
          packageRoot.isConsumableComponent,
        );
        expect(consumableSubpath.isConsumableEffect).toBe(
          packageRoot.isConsumableEffect,
        );
        expect(consumableSubpath.isConsumableStatusEffect).toBe(
          packageRoot.isConsumableStatusEffect,
        );
        expect(consumableSubpath.isFoodComponent).toBe(
          packageRoot.isFoodComponent,
        );
        expect(consumableSubpath.isItemUseComponents).toBe(
          packageRoot.isItemUseComponents,
        );
        expect(consumableSubpath.isUseRemainderComponent).toBe(
          packageRoot.isUseRemainderComponent,
        );
        expect(useCooldownSubpath.useCooldownComponent).toBe(
          packageRoot.useCooldownComponent,
        );
        expect(useCooldownSubpath.cooldownExpiresAt).toBe(
          packageRoot.cooldownExpiresAt,
        );
        expect(useCooldownSubpath.isCooldownActive).toBe(
          packageRoot.isCooldownActive,
        );
        expect(useCooldownSubpath.isUseCooldownComponent).toBe(
          packageRoot.isUseCooldownComponent,
        );
        expect(portalSubpath.MIN_PORTAL_WIDTH).toBe(packageRoot.MIN_PORTAL_WIDTH);
        expect(portalSubpath.MAX_PORTAL_WIDTH).toBe(packageRoot.MAX_PORTAL_WIDTH);
        expect(portalSubpath.MIN_PORTAL_HEIGHT).toBe(packageRoot.MIN_PORTAL_HEIGHT);
        expect(portalSubpath.MAX_PORTAL_HEIGHT).toBe(packageRoot.MAX_PORTAL_HEIGHT);
        expect(explosionSubpath).not.toHaveProperty("resistsExplosion");
        expect(packageRoot).not.toHaveProperty("resistsExplosion");
        expect(explosionSubpath.DEFAULT_EXPLOSION_LIMITS).toBe(
          packageRoot.DEFAULT_EXPLOSION_LIMITS,
        );
        expect(frameSubpath).toBeDefined();
        expect(frameTimingSubpath.clampFrameDelta).toBe(
          packageRoot.clampFrameDelta,
        );
        expect(frameTimingSubpath.frameDeltaBetween).toBe(
          packageRoot.frameDeltaBetween,
        );
        expect(frameTimingSubpath.tickDuration).toBe(packageRoot.tickDuration);
        expect(frameTimingSubpath.physicsSubstepDuration).toBe(
          packageRoot.physicsSubstepDuration,
        );
        expect(frameTimingSubpath.addTick).toBe(packageRoot.addTick);
        expect(frameTimingSubpath.secondsForTicks).toBe(
          packageRoot.secondsForTicks,
        );
        expect(frameTimingSubpath.interpolationFraction).toBe(
          packageRoot.interpolationFraction,
        );
        expect(toolComponentSubpath.compileToolComponent).toBe(
          packageRoot.compileToolComponent,
        );
        expect(toolComponentSubpath.resolveToolMiningProperties).toBe(
          packageRoot.resolveToolMiningProperties,
        );
        expect(toolComponentSubpath.isToolComponent).toBe(
          packageRoot.isToolComponent,
        );
        expect(weaponSubpath.weaponComponent).toBe(packageRoot.weaponComponent);
        expect(weaponSubpath.isWeaponComponent).toBe(
          packageRoot.isWeaponComponent,
        );
        expect(vehicleSubpath.VEHICLE_TYPES).toBe(packageRoot.VEHICLE_TYPES);
        expect(vehicleSubpath.isVehicleType).toBe(packageRoot.isVehicleType);
        expect(vehicleSubpath.VehicleId).toBe(packageRoot.VehicleId);
        expect(vehicleSubpath.OccupantId).toBe(packageRoot.OccupantId);
        expect(weatherSubpath.isWeather).toBe(packageRoot.isWeather);
      }),
    ));
  it("supports retained settings package subpath exports", () =>
    Effect.runPromise(
      Effect.promise(async () => {
        const packageRootPath = "@nerima-games/mc-kernel";
        const settingsPath = "@nerima-games/mc-kernel/domain/settings";
        const packageRoot = await import(packageRootPath);
        const settingsSubpath = await import(settingsPath);

        expect(settingsSubpath.DEFAULT_SETTINGS).toBe(
          packageRoot.DEFAULT_SETTINGS,
        );
        expect(settingsSubpath.normaliseSettings).toBe(
          packageRoot.normaliseSettings,
        );
        expect(settingsSubpath.normaliseSettings).toBeDefined();
        expect(settingsSubpath.normaliseKeyBindings).toBeDefined();
        expect(settingsSubpath.normaliseKeyBindings).toBe(
          packageRoot.normaliseKeyBindings,
        );
        expect(settingsSubpath.rebindKey).toBe(packageRoot.rebindKey);
        expect(settingsSubpath.unbindKey).toBe(packageRoot.unbindKey);
      }),
    ));
  it("exports the canonical Eye of Ender item identity", () =>
    Effect.runPromise(
      Effect.sync(() => {
        expect(kernel.isItemType("eye_of_ender")).toBe(true);
        expect(kernel.itemIdOf("eye_of_ender")).toBe(
          kernel.itemDefinitionOf("eye_of_ender").id,
        );
        expect(kernel.isPlaceableItem("eye_of_ender")).toBe(false);
      }),
    ));

  it("exports the canonical redstone dust placement bridge", () =>
    Effect.runPromise(
      Effect.sync(() => {
        expect(kernel.isPlaceableItem("redstone_dust")).toBe(true);
        expect(kernel.blockOfPlaceableItem("redstone_dust")).toBe(
          "redstone_wire",
        );
        expect(kernel.itemOfBlock("redstone_wire")).toBe("redstone_dust");
      }),
    ));

  it("exports the canonical enchanted-book item identity", () =>
    Effect.runPromise(
      Effect.sync(() => {
        expectCanonicalItem("enchanted_book", {
          id: ENCHANTED_BOOK_ID,
          maxStack: SINGLE_ITEM_STACK,
        });
      }),
    ));

  it("exports the canonical plain-book item identity", () =>
    Effect.runPromise(
      Effect.sync(() => {
        expectCanonicalItem("book", {
          id: BOOK_ID,
          maxStack: STANDARD_ITEM_STACK,
        });
      }),
    ));

  it("exports fluid and vehicle item identities with canonical metadata", () =>
    Effect.runPromise(
      Effect.sync(() => {
        expectCanonicalItem("bucket", {
          id: BUCKET_ID,
          maxStack: BUCKET_MAX_STACK,
        });
        for (const type of [
          "water_bucket",
          "lava_bucket",
          "oak_boat",
          "minecart",
        ] as const) {
          expectCanonicalItem(type, { maxStack: SINGLE_ITEM_STACK });
        }
      }),
    ));

  it("exports fishing item identities with canonical metadata", () =>
    Effect.runPromise(
      Effect.sync(() => {
        expectCanonicalItem("fishing_rod", {
          id: FISHING_ROD_ID,
          maxStack: SINGLE_ITEM_STACK,
        });
        expectCanonicalItem("saddle", {
          id: SADDLE_ID,
          maxStack: SINGLE_ITEM_STACK,
        });
        const stackableFishingItems = [
          "cod",
          "salmon",
          "tropical_fish",
          "pufferfish",
          "bowl",
          "leather",
          "bone",
          "name_tag",
        ] as const;
        for (const type of stackableFishingItems) {
          expectCanonicalItem(type, { maxStack: STANDARD_ITEM_STACK });
        }
      }),
    ));

  it("keeps the canonical ItemStack payload and slot boundary", () =>
    Effect.runPromise(
      Effect.sync(() => {
        const stack = resultValue(kernel.itemStack("stone", kernel.StackCount(2)));
        expect(Object.keys(stack).sort()).toEqual(["components", "count", "item"]);
        expect(stack.count).toBe(2);
        expect(resultValue(kernel.splitItemStack(stack, kernel.TransferQuantity(2))).remainder).toBeUndefined();
        const left = resultValue(kernel.itemStack("stone", kernel.StackCount(1)));
        const right = resultValue(kernel.itemStack("stone", kernel.StackCount(1)));
        expect(resultValue(kernel.mergeItemStacks(left, right)).remainder).toBeUndefined();
        const invalidStack = kernel.itemStackFromUnknown("stone", 0);
        expect(Result.isFailure(invalidStack)).toBe(true);
        if (Result.isFailure(invalidStack)) {
          expect(invalidStack.failure).toMatchObject({ _tag: "ItemValidationFailure", reason: "out-of-range" });
        }
        const conflict = kernel.decodeItemComponentPatch({
            "minecraft:max_stack_size": 1,
            "!minecraft:max_stack_size": 1,
          });
        expect(Result.isFailure(conflict)).toBe(true);
        if (Result.isFailure(conflict)) {
          expect(conflict.failure).toMatchObject({ _tag: "ItemComponentPatchConflictError", componentKey: "minecraft:max_stack_size" });
        }
      }),
    ));
});

// A star export silently drops a name that two modules both export, so the
// barrel can lose a binding without any tool reporting an error. Comparing the
// identity of every runtime export against its owning module is what catches it.
describe("shared vocabulary added for the downstream repositories", () => {
  const newModules = {
    biome: biomeModule,
    "block-entity": blockEntityModule,
    "damage-type": damageTypeModule,
    "entity-type": entityTypeModule,
    "game-mode": gameModeModule,
    heightmap: heightmapModule,
    light: lightModule,
    "random-source": randomSourceModule,
    "status-effect": statusEffectModule,
    "tag-membership": tagMembershipModule,
  };

  it("reaches every runtime export through the package barrel", () =>
    Effect.runPromise(
      Effect.sync(() => {
        const barrel: Readonly<Record<string, unknown>> = kernel;
        for (const [name, owner] of Object.entries(newModules)) {
          const owned: Readonly<Record<string, unknown>> = owner;
          const names = Object.keys(owned);
          expect(names.length, `${name} exports nothing at runtime`).toBeGreaterThan(0);
          for (const exported of names) {
            expect(barrel[exported], `${name}.${exported}`).toBe(owned[exported]);
          }
        }
      }),
    ));

  it("narrows the closed vocabularies and rejects values outside them", () =>
    Effect.runPromise(
      Effect.sync(() => {
        expect(entityTypeModule.isEntityType("creeper")).toBe(true);
        expect(entityTypeModule.isEntityType("not_an_entity")).toBe(false);
        expect(statusEffectModule.isStatusEffectName("poison")).toBe(true);
        expect(statusEffectModule.isStatusEffectName("not_an_effect")).toBe(false);
        expect(biomeModule.isBiomeType("plains")).toBe(true);
        expect(biomeModule.isBiomeType("not_a_biome")).toBe(false);
        expect(damageTypeModule.isDamageTypeName("lava")).toBe(true);
        expect(damageTypeModule.isDamageTypeName("not_a_damage_type")).toBe(false);
        expect(gameModeModule.isGameMode("creative")).toBe(true);
        expect(gameModeModule.isGameMode("not_a_mode")).toBe(false);
        expect(gameModeModule.isDifficulty("hard")).toBe(true);
        expect(gameModeModule.isDifficulty("not_a_difficulty")).toBe(false);
      }),
    ));
});
