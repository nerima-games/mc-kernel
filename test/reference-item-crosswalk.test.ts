import { describe, expect, it } from 'vitest'

import { ITEM_TYPES, type ItemType } from '../src/domain/item/item-type'
import { itemDefinitionOf, itemIdOf, itemTypeOfId } from '../src/domain/item/item-registry'

/**
 * The 124 item ids declared by the reference implementation
 * (`takeokunn/ts-minecraft` at 1133a55, `packages/core/domain/item-type.ts`),
 * each with the kernel key it resolves to. The pairs are the "Item IDs"
 * table of mc-compose `docs/execution/reference-content-ids.md`.
 *
 * `MAP` resolves to the blank `map` item, which is what the reference's
 * `paper-compass-to-map` recipe makes; the table still lists `filled_map`
 * because it predates the `map` item.
 */
const REFERENCE_ITEM_CROSSWALK = [
  ['STICKS', 'stick'],
  ['COAL', 'coal'],
  ['WOODEN_SWORD', 'wooden_sword'],
  ['STONE_SWORD', 'stone_sword'],
  ['IRON_SWORD', 'iron_sword'],
  ['DIAMOND_SWORD', 'diamond_sword'],
  ['GOLD_SWORD', 'gold_sword'],
  ['WOODEN_PICKAXE', 'wooden_pickaxe'],
  ['STONE_PICKAXE', 'stone_pickaxe'],
  ['RAW_IRON', 'raw_iron'],
  ['IRON_INGOT', 'iron_ingot'],
  ['IRON_PICKAXE', 'iron_pickaxe'],
  ['RAW_GOLD', 'raw_gold'],
  ['GOLD_INGOT', 'gold_ingot'],
  ['DIAMOND', 'diamond'],
  ['REDSTONE_DUST', 'redstone_dust'],
  ['GLOWSTONE_DUST', 'glowstone_dust'],
  ['GLASS_BOTTLE', 'glass_bottle'],
  ['POTION_SWIFTNESS', 'potion_of_swiftness'],
  ['POTION_HEALING', 'potion_of_healing'],
  ['LAPIS_LAZULI', 'lapis_lazuli'],
  ['EMERALD', 'emerald'],
  ['DIAMOND_PICKAXE', 'diamond_pickaxe'],
  ['GOLD_PICKAXE', 'gold_pickaxe'],
  ['ROTTEN_FLESH', 'rotten_flesh'],
  ['APPLE', 'apple'],
  ['BREAD', 'bread'],
  ['CARROT', 'carrot'],
  ['POTATO', 'potato'],
  ['RAW_PORKCHOP', 'porkchop'],
  ['COOKED_PORKCHOP', 'cooked_porkchop'],
  ['RAW_MUTTON', 'mutton'],
  ['COOKED_MUTTON', 'cooked_mutton'],
  ['RAW_CHICKEN', 'chicken'],
  ['COOKED_CHICKEN', 'cooked_chicken'],
  ['COOKED_BEEF', 'cooked_beef'],
  ['GOLDEN_APPLE', 'golden_apple'],
  ['RAW_COD', 'cod'],
  ['COOKED_COD', 'cooked_cod'],
  ['RAW_SALMON', 'salmon'],
  ['COOKED_SALMON', 'cooked_salmon'],
  ['TROPICAL_FISH', 'tropical_fish'],
  ['PUFFERFISH', 'pufferfish'],
  ['WHEAT', 'wheat'],
  ['WHEAT_SEEDS', 'wheat_seeds'],
  ['BONE_MEAL', 'bone_meal'],
  ['RAW_BEEF', 'beef'],
  ['LEATHER', 'leather'],
  ['WOOL', 'wool'],
  ['GUNPOWDER', 'gunpowder'],
  ['BONE', 'bone'],
  ['ARROW', 'arrow'],
  ['SNOWBALL', 'snowball'],
  ['FEATHER', 'feather'],
  ['INK_SAC', 'ink_sac'],
  ['PRISMARINE_SHARD', 'prismarine_shard'],
  ['AMETHYST_SHARD', 'amethyst_shard'],
  ['STRING', 'string'],
  ['SPIDER_EYE', 'spider_eye'],
  ['ENDER_PEARL', 'ender_pearl'],
  ['BOOK', 'book'],
  ['PAPER', 'paper'],
  ['CHORUS_FRUIT', 'chorus_fruit'],
  ['DRAGON_BREATH', 'dragon_breath'],
  ['DRAGON_EGG', 'dragon_egg'],
  ['ELYTRA', 'elytra'],
  ['END_CRYSTAL', 'end_crystal'],
  ['ENDER_EYE', 'eye_of_ender'],
  ['POPPED_CHORUS_FRUIT', 'popped_chorus_fruit'],
  ['SHULKER_SHELL', 'shulker_shell'],
  ['BOW', 'bow'],
  ['FISHING_ROD', 'fishing_rod'],
  ['SHIELD', 'shield'],
  ['COMPASS', 'compass'],
  ['CLOCK', 'clock'],
  ['MAP', 'map'],
  ['SPYGLASS', 'spyglass'],
  ['WOODEN_HOE', 'wooden_hoe'],
  ['STONE_HOE', 'stone_hoe'],
  ['IRON_HOE', 'iron_hoe'],
  ['DIAMOND_HOE', 'diamond_hoe'],
  ['GOLD_HOE', 'gold_hoe'],
  ['WOODEN_SHOVEL', 'wooden_shovel'],
  ['STONE_SHOVEL', 'stone_shovel'],
  ['IRON_SHOVEL', 'iron_shovel'],
  ['DIAMOND_SHOVEL', 'diamond_shovel'],
  ['GOLD_SHOVEL', 'gold_shovel'],
  ['WOODEN_AXE', 'wooden_axe'],
  ['STONE_AXE', 'stone_axe'],
  ['IRON_AXE', 'iron_axe'],
  ['DIAMOND_AXE', 'diamond_axe'],
  ['GOLD_AXE', 'gold_axe'],
  ['LEATHER_HELMET', 'leather_helmet'],
  ['LEATHER_CHESTPLATE', 'leather_chestplate'],
  ['LEATHER_LEGGINGS', 'leather_leggings'],
  ['LEATHER_BOOTS', 'leather_boots'],
  ['IRON_HELMET', 'iron_helmet'],
  ['IRON_CHESTPLATE', 'iron_chestplate'],
  ['IRON_LEGGINGS', 'iron_leggings'],
  ['IRON_BOOTS', 'iron_boots'],
  ['GOLD_HELMET', 'gold_helmet'],
  ['GOLD_CHESTPLATE', 'gold_chestplate'],
  ['GOLD_LEGGINGS', 'gold_leggings'],
  ['GOLD_BOOTS', 'gold_boots'],
  ['DIAMOND_HELMET', 'diamond_helmet'],
  ['DIAMOND_CHESTPLATE', 'diamond_chestplate'],
  ['DIAMOND_LEGGINGS', 'diamond_leggings'],
  ['DIAMOND_BOOTS', 'diamond_boots'],
  ['FLINT', 'flint'],
  ['FLINT_AND_STEEL', 'flint_and_steel'],
  ['SHEARS', 'shears'],
  ['BUCKET', 'bucket'],
  ['WATER_BUCKET', 'water_bucket'],
  ['LAVA_BUCKET', 'lava_bucket'],
  ['BOAT', 'oak_boat'],
  ['MINECART', 'minecart'],
  ['CHARCOAL', 'charcoal'],
  ['BLAZE_ROD', 'blaze_rod'],
  ['BLAZE_POWDER', 'blaze_powder'],
  ['NETHER_WART', 'nether_wart'],
  ['POTION_AWKWARD', 'awkward_potion'],
  ['POTION_SWIFTNESS_II', 'potion_of_swiftness_ii'],
  ['POTION_HEALING_II', 'potion_of_healing_ii'],
  ['POTION_SWIFTNESS_LONG', 'potion_of_swiftness_long'],
] as const satisfies ReadonlyArray<readonly [string, ItemType]>

describe('reference item id crosswalk', () => {
  it('covers the 124 reference item ids once each', () => {
    expect(REFERENCE_ITEM_CROSSWALK).toHaveLength(124)
    expect(new Set(REFERENCE_ITEM_CROSSWALK.map(([reference]) => reference)).size).toBe(124)
  })

  it('maps every reference id to a distinct kernel key', () => {
    expect(new Set(REFERENCE_ITEM_CROSSWALK.map(([, key]) => key)).size).toBe(124)
  })

  it('resolves every reference id to a registered item with a permanent id', () => {
    const unresolved = REFERENCE_ITEM_CROSSWALK.filter(([, key]) =>
      !ITEM_TYPES.includes(key) || itemDefinitionOf(key) === undefined || itemTypeOfId(itemIdOf(key)) !== key,
    ).map(([reference]) => reference)

    expect(unresolved).toStrictEqual([])
  })
})
