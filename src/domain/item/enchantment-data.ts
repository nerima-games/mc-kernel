import { Brand } from 'effect'
import { ITEM_TYPES, type ItemType } from './item-type.js'
import {
  VANILLA_26_3_ENCHANTABLE_TAG_ITEMS,
  VANILLA_26_3_ENCHANTMENT_IDS,
  VANILLA_26_3_ENCHANTMENT_ITEM_TAGS,
  VANILLA_26_3_ENCHANTMENT_MAX_LEVELS,
} from '../world/vanilla-26-3-generated.js'
import { EnchantmentLevel } from '../time/quantities.js'

type AnvilRuleMaterialCost = number & Brand.Brand<'AnvilRuleMaterialCost'>

const AnvilRuleMaterialCost: Brand.Constructor<AnvilRuleMaterialCost> =
  Brand.nominal<AnvilRuleMaterialCost>()

export const SUPPORTED_VANILLA_ENCHANTMENT_IDS: typeof VANILLA_26_3_ENCHANTMENT_IDS = VANILLA_26_3_ENCHANTMENT_IDS
/*
  'aqua_affinity',
  'bane_of_arthropods',
  'binding_curse',
  'blast_protection',
  'depth_strider',
  'efficiency',
  'feather_falling',
  'fire_aspect',
  'fire_protection',
  'flame',
  'fortune',
  'frost_walker',
  'infinity',
  'knockback',
  'looting',
  'luck_of_the_sea',
  'lure',
  'mending',
  'power',
  'projectile_protection',
  'protection',
  'punch',
  'respiration',
  'sharpness',
  'silk_touch',
  'smite',
  'soul_speed',
  'sweeping_edge',
  'swift_sneak',
  'thorns',
  'unbreaking',
  'vanishing_curse',
] as const */

export type SupportedVanillaEnchantmentId = (typeof SUPPORTED_VANILLA_ENCHANTMENT_IDS)[number]

type VanillaEnchantmentRule = Readonly<{
  readonly id: SupportedVanillaEnchantmentId
  readonly maxLevel: EnchantmentLevel
  readonly applicableItems: ReadonlyArray<ItemType>
  /** Vanilla `primary_items`: what the enchanting table and level-based loot may roll; a subset of `applicableItems`. */
  readonly primaryItems: ReadonlyArray<ItemType>
  readonly incompatibleWith: ReadonlyArray<SupportedVanillaEnchantmentId>
  readonly costPerLevel: AnvilRuleMaterialCost
}>

export type VanillaAnvilCost = Readonly<{
  readonly item: AnvilRuleMaterialCost
  readonly book: AnvilRuleMaterialCost
}>

const anvilCost = (item: number, book: number): VanillaAnvilCost => ({
  item: AnvilRuleMaterialCost(item),
  book: AnvilRuleMaterialCost(book),
})

export const VANILLA_ENCHANTMENT_COSTS: Readonly<
  Record<SupportedVanillaEnchantmentId, VanillaAnvilCost>
> = {
  aqua_affinity: anvilCost(4, 2),
  bane_of_arthropods: anvilCost(2, 1),
  binding_curse: anvilCost(8, 4),
  blast_protection: anvilCost(4, 2),
  depth_strider: anvilCost(4, 2),
  efficiency: anvilCost(1, 1),
  feather_falling: anvilCost(2, 1),
  fire_aspect: anvilCost(4, 2),
  fire_protection: anvilCost(2, 1),
  flame: anvilCost(4, 2),
  fortune: anvilCost(4, 2),
  frost_walker: anvilCost(4, 2),
  infinity: anvilCost(8, 4),
  knockback: anvilCost(2, 1),
  looting: anvilCost(4, 2),
  luck_of_the_sea: anvilCost(4, 2),
  lure: anvilCost(4, 2),
  mending: anvilCost(4, 2),
  power: anvilCost(1, 1),
  projectile_protection: anvilCost(2, 1),
  protection: anvilCost(1, 1),
  punch: anvilCost(4, 2),
  respiration: anvilCost(4, 2),
  sharpness: anvilCost(1, 1),
  silk_touch: anvilCost(8, 4),
  smite: anvilCost(2, 1),
  soul_speed: anvilCost(8, 4),
  sweeping_edge: anvilCost(4, 2),
  swift_sneak: anvilCost(8, 4),
  thorns: anvilCost(8, 4),
  unbreaking: anvilCost(2, 1),
  vanishing_curse: anvilCost(8, 4),
  breach: anvilCost(4, 2),
  channeling: anvilCost(8, 4),
  density: anvilCost(2, 1),
  impaling: anvilCost(4, 2),
  loyalty: anvilCost(2, 1),
  lunge: anvilCost(2, 1),
  multishot: anvilCost(4, 2),
  piercing: anvilCost(1, 1),
  quick_charge: anvilCost(2, 1),
  riptide: anvilCost(4, 2),
  wind_burst: anvilCost(4, 2),
} as const satisfies Record<SupportedVanillaEnchantmentId, VanillaAnvilCost>

// The nine items the kernel names `gold_*`; vanilla data names them `golden_*`.
const VANILLA_ITEM_NAMES: Readonly<Partial<Record<ItemType, string>>> = {
  gold_sword: 'golden_sword',
  gold_axe: 'golden_axe',
  gold_pickaxe: 'golden_pickaxe',
  gold_shovel: 'golden_shovel',
  gold_hoe: 'golden_hoe',
  gold_helmet: 'golden_helmet',
  gold_chestplate: 'golden_chestplate',
  gold_leggings: 'golden_leggings',
  gold_boots: 'golden_boots',
}

// Targets the kernel accepts beyond vanilla 26.3.
const EXTENDED_ITEMS: Readonly<Partial<Record<SupportedVanillaEnchantmentId, ReadonlyArray<ItemType>>>> = {
  fortune: ['shears'],
  silk_touch: ['shears'],
}

type EnchantableTag = keyof typeof VANILLA_26_3_ENCHANTABLE_TAG_ITEMS

const itemsIn = (id: SupportedVanillaEnchantmentId, tag: EnchantableTag): ReadonlyArray<ItemType> => {
  const vanilla: ReadonlySet<string> = new Set(VANILLA_26_3_ENCHANTABLE_TAG_ITEMS[tag])
  const extended = EXTENDED_ITEMS[id] ?? []
  return ITEM_TYPES.filter((item) => vanilla.has(VANILLA_ITEM_NAMES[item] ?? item) || extended.includes(item))
}

type VanillaEnchantmentRuleDefinition = Readonly<{
  readonly id: SupportedVanillaEnchantmentId
  readonly maxLevel: EnchantmentLevel
  readonly applicableItems: ReadonlyArray<ItemType>
  readonly primaryItems: ReadonlyArray<ItemType>
  readonly incompatibleWith: ReadonlyArray<SupportedVanillaEnchantmentId>
}>

const defineRule = (
  id: SupportedVanillaEnchantmentId,
  maxLevel: number,
  incompatibleWith: ReadonlyArray<SupportedVanillaEnchantmentId> = [],
): VanillaEnchantmentRuleDefinition => ({
  id,
  maxLevel: EnchantmentLevel(maxLevel),
  applicableItems: itemsIn(id, VANILLA_26_3_ENCHANTMENT_ITEM_TAGS[id].supported),
  primaryItems: itemsIn(id, VANILLA_26_3_ENCHANTMENT_ITEM_TAGS[id].primary),
  incompatibleWith,
})

const VANILLA_ENCHANTMENT_RULE_DEFINITIONS = [
  defineRule('aqua_affinity', 1),
  defineRule('bane_of_arthropods', 5, ['sharpness', 'smite']),
  defineRule('binding_curse', 1),
  defineRule('blast_protection', 4, ['protection', 'fire_protection', 'projectile_protection']),
  defineRule('depth_strider', 3, ['frost_walker']),
  defineRule('efficiency', 5),
  defineRule('feather_falling', 4),
  defineRule('fire_aspect', 2),
  defineRule('fire_protection', 4, ['protection', 'blast_protection', 'projectile_protection']),
  defineRule('flame', 1),
  defineRule('fortune', 3, ['silk_touch']),
  defineRule('frost_walker', 2, ['depth_strider']),
  defineRule('infinity', 1, ['mending']),
  defineRule('knockback', 2),
  defineRule('looting', 3),
  defineRule('luck_of_the_sea', 3),
  defineRule('lure', 3),
  defineRule('mending', 1, ['infinity']),
  defineRule('power', 5),
  defineRule('projectile_protection', 4, ['protection', 'fire_protection', 'blast_protection']),
  defineRule('protection', 4, ['fire_protection', 'blast_protection', 'projectile_protection']),
  defineRule('punch', 2),
  defineRule('respiration', 3),
  defineRule('sharpness', 5, ['smite', 'bane_of_arthropods']),
  defineRule('silk_touch', 1, ['fortune']),
  defineRule('smite', 5, ['sharpness', 'bane_of_arthropods']),
  defineRule('soul_speed', 3),
  defineRule('sweeping_edge', 3),
  defineRule('swift_sneak', 3),
  defineRule('thorns', 3),
  defineRule('unbreaking', 3),
  defineRule('vanishing_curse', 1),
  defineRule('breach', VANILLA_26_3_ENCHANTMENT_MAX_LEVELS.breach),
  defineRule('channeling', VANILLA_26_3_ENCHANTMENT_MAX_LEVELS.channeling),
  defineRule('density', VANILLA_26_3_ENCHANTMENT_MAX_LEVELS.density),
  defineRule('impaling', VANILLA_26_3_ENCHANTMENT_MAX_LEVELS.impaling),
  defineRule('loyalty', VANILLA_26_3_ENCHANTMENT_MAX_LEVELS.loyalty),
  defineRule('lunge', VANILLA_26_3_ENCHANTMENT_MAX_LEVELS.lunge),
  defineRule('multishot', VANILLA_26_3_ENCHANTMENT_MAX_LEVELS.multishot),
  defineRule('piercing', VANILLA_26_3_ENCHANTMENT_MAX_LEVELS.piercing),
  defineRule('quick_charge', VANILLA_26_3_ENCHANTMENT_MAX_LEVELS.quick_charge),
  defineRule('riptide', VANILLA_26_3_ENCHANTMENT_MAX_LEVELS.riptide),
  defineRule('wind_burst', VANILLA_26_3_ENCHANTMENT_MAX_LEVELS.wind_burst),
] as const

type VanillaAnvilCostSource = keyof VanillaAnvilCost

const rulesForCostSource = (
  costSource: VanillaAnvilCostSource,
): ReadonlyArray<VanillaEnchantmentRule> =>
  VANILLA_ENCHANTMENT_RULE_DEFINITIONS.map(({ id, maxLevel, applicableItems, primaryItems, incompatibleWith }) => ({
    id,
    maxLevel,
    applicableItems,
    primaryItems,
    incompatibleWith,
    costPerLevel: VANILLA_ENCHANTMENT_COSTS[id][costSource],
  }))

export const SUPPORTED_VANILLA_BOOK_ENCHANTMENT_RULES: ReadonlyArray<VanillaEnchantmentRule> =
  rulesForCostSource('book')
export const SUPPORTED_VANILLA_ITEM_ENCHANTMENT_RULES: ReadonlyArray<VanillaEnchantmentRule> =
  rulesForCostSource('item')
export const SUPPORTED_VANILLA_ENCHANTMENT_RULES: ReadonlyArray<VanillaEnchantmentRule> =
  SUPPORTED_VANILLA_BOOK_ENCHANTMENT_RULES
