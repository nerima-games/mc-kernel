import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { describe, expect, it } from 'vitest'
import * as Schema from 'effect/Schema'
import {
  BIOME_TYPES,
  BLOCK_TYPES,
  DAMAGE_TYPE_NAMES,
  ITEM_TYPES,
  STATUS_EFFECT_NAMES,
  SUPPORTED_VANILLA_ENCHANTMENT_IDS,
  SUPPORTED_VANILLA_ENCHANTMENT_RULES,
  VANILLA_CRAFTING_RECIPES,
  VANILLA_BREWING_RECIPES,
  VANILLA_SMELTING_RECIPES,
  VANILLA_ITEM_TAG_MEMBERSHIPS,
} from '../src/index.js'
import { propertiesOfBiomeType } from '../src/domain/world/biome-validation.js'

const GOLDEN = join(process.cwd(), 'test', 'golden')

const parseJson = (text: string): unknown => JSON.parse(text)

const readGolden = <S extends Schema.ConstraintDecoder<unknown, never>>(
  name: string,
  schema: S,
): S["Type"] =>
  Schema.decodeUnknownSync(schema)(parseJson(readFileSync(join(GOLDEN, name), 'utf8')))

const stringArray = Schema.Array(Schema.String)
const unknownRecord = Schema.Record(Schema.String, Schema.Unknown)
const golden = {
  biome: readGolden('vanilla-biome.json', unknownRecord),
  block: readGolden('vanilla-block.json', unknownRecord),
  damageType: readGolden('vanilla-damage-type.json', stringArray),
  enchantment: readGolden('vanilla-enchantment.json', unknownRecord),
  item: readGolden('vanilla-item.json', stringArray),
  mobEffect: readGolden('vanilla-mob-effect.json', stringArray),
  recipe: readGolden('vanilla-recipe.json', unknownRecord),
  tag: readGolden('vanilla-tag.json', unknownRecord),
}

const keysOf = (value: Readonly<Record<string, unknown>>): ReadonlyArray<string> => Object.keys(value)

const smeltingCrosswalk = [
  ['charcoal', 'charcoal'],
  ['charcoal_from_spruce_log', 'charcoal'],
  ['charcoal_from_jungle_log', 'charcoal'],
  ['charcoal_from_acacia_log', 'charcoal'],
  ['popped_chorus_fruit', 'popped_chorus_fruit'],
  ['baked_potato', 'baked_potato'],
  ['cooked_beef', 'cooked_beef'],
  ['cooked_porkchop', 'cooked_porkchop'],
  ['cooked_mutton', 'cooked_mutton'],
  ['cooked_chicken', 'cooked_chicken'],
  ['cooked_rabbit', 'cooked_rabbit'],
  ['cooked_cod', 'cooked_cod'],
  ['cooked_salmon', 'cooked_salmon'],
  ['iron_ingot_from_raw_iron', 'iron_ingot_from_smelting_raw_iron'],
  ['iron_ingot_from_iron_ore', 'iron_ingot_from_smelting_iron_ore'],
  ['copper_ingot_from_raw_copper', 'copper_ingot_from_smelting_raw_copper'],
  ['copper_ingot_from_copper_ore', 'copper_ingot_from_smelting_copper_ore'],
  ['copper_ingot_from_deepslate_copper_ore', 'copper_ingot_from_smelting_deepslate_copper_ore'],
  ['gold_ingot_from_raw_gold', 'gold_ingot_from_smelting_raw_gold'],
  ['gold_ingot_from_gold_ore', 'gold_ingot_from_smelting_gold_ore'],
  ['gold_ingot_from_deepslate_gold_ore', 'gold_ingot_from_smelting_deepslate_gold_ore'],
  ['stone', 'stone'],
  ['smooth_stone', 'smooth_stone'],
  ['glass', 'glass'],
  ['nether_brick', 'nether_brick'],
  ['coal_from_coal_ore', 'coal_from_smelting_coal_ore'],
  ['diamond_from_diamond_ore', 'diamond_from_smelting_diamond_ore'],
  ['emerald_from_emerald_ore', 'emerald_from_smelting_emerald_ore'],
  ['lapis_lazuli_from_lapis_ore', 'lapis_lazuli_from_smelting_lapis_ore'],
  ['redstone_from_redstone_ore', 'redstone_from_smelting_redstone_ore'],
  ['iron_ingot_from_deepslate_iron_ore', 'iron_ingot_from_smelting_deepslate_iron_ore'],
  ['coal_from_deepslate_coal_ore', 'coal_from_smelting_deepslate_coal_ore'],
  ['diamond_from_deepslate_diamond_ore', 'diamond_from_smelting_deepslate_diamond_ore'],
  ['emerald_from_deepslate_emerald_ore', 'emerald_from_smelting_deepslate_emerald_ore'],
  ['lapis_lazuli_from_deepslate_lapis_ore', 'lapis_lazuli_from_smelting_deepslate_lapis_ore'],
  ['redstone_from_deepslate_redstone_ore', 'redstone_from_smelting_deepslate_redstone_ore'],
] as const

const brewingCrosswalk = [
  ['awkward_potion', 'water_nether_wart'],
  ['swiftness', 'awkward_sugar'],
  ['strong_swiftness', 'swiftness_glowstone_dust'],
  ['long_swiftness', 'swiftness_redstone'],
  ['poison', 'awkward_spider_eye'],
  ['regeneration', 'awkward_ghast_tear'],
  ['healing', 'awkward_glistering_melon_slice'],
  ['strong_healing', 'healing_glowstone_dust'],
] as const

const smeltingGolden = Schema.Struct({
  type: Schema.Literal('minecraft:smelting'), ingredient: Schema.String,
  experience: Schema.Number, cookingtime: Schema.Number,
  result: Schema.Struct({ id: Schema.String }),
})
const brewingGolden = Schema.Struct({
  type: Schema.Literal('minecraft:brewing'),
  input: Schema.Struct({ item: Schema.String, potion_contents: Schema.Struct({ potions: Schema.String }) }),
  reagent: Schema.Struct({ item: Schema.String }),
  output: Schema.Struct({ id: Schema.String, components: Schema.Struct({
    'minecraft:potion_contents': Schema.Struct({ potion: Schema.String }),
  }) }),
})
const potionIds: Readonly<Record<string, string>> = {
  water_bottle: 'water', awkward_potion: 'awkward', potion_of_swiftness: 'swiftness',
  potion_of_swiftness_ii: 'strong_swiftness', potion_of_swiftness_long: 'long_swiftness',
  potion_of_poison: 'poison', potion_of_regeneration: 'regeneration',
  potion_of_healing: 'healing', potion_of_healing_ii: 'strong_healing',
}

const conformanceDocument = readFileSync(join(process.cwd(), 'docs', 'conformance.md'), 'utf8')

const conformanceCounts = (id: string, prefix: string): readonly [number, number] => {
  const row = conformanceDocument.split('\n').find((line) => line.startsWith(`| \`mc-kernel:${id}\` |`))
  if (row === undefined) throw new Error(`missing conformance row: ${id}`)
  const match = new RegExp(`^\\| [\\u0060]mc-kernel:${id}[\\u0060] \\| [\\u0060]mc-kernel[\\u0060] \\| ${prefix} (\\d+)\\/(\\d+)\\b`).exec(row)
  if (match === null) throw new Error(`invalid conformance row counts: ${id}`)
  return [Number(match[1]), Number(match[2])]
}

describe('Minecraft Java Edition 26.3 V-1 golden', () => {
  it('matches every represented smelting input and output against the golden', () => {
    expect(smeltingCrosswalk).toHaveLength(36)
    expect(VANILLA_SMELTING_RECIPES.map(({ id }) => id).sort()).toEqual(
      smeltingCrosswalk.map(([id]) => `minecraft:${id}`).sort(),
    )
    const tagContains = (tag: string, item: string): boolean => {
      const row = Schema.decodeUnknownSync(Schema.Struct({ values: Schema.Array(Schema.String) }))(golden.tag[tag])
      return row.values.some((value) => value === `minecraft:${item}` ||
        (value.startsWith('#minecraft:') && tagContains(value.slice(11), item)))
    }
    for (const [id, goldenId] of smeltingCrosswalk) {
      const recipe = VANILLA_SMELTING_RECIPES.find((entry) => entry.id === `minecraft:${id}`)
      expect(recipe, id).toBeDefined()
      if (recipe === undefined) throw new Error(`Missing smelting recipe ${id}`)
      const reference = Schema.decodeUnknownSync(smeltingGolden)(golden.recipe[goldenId])
      if (reference.ingredient.startsWith('#minecraft:')) {
        expect(tagContains(reference.ingredient.slice(11), recipe.input), id).toBe(true)
      } else {
        expect(`minecraft:${recipe.input}`, id).toBe(reference.ingredient)
      }
      expect(`minecraft:${recipe.output.item === 'redstone_dust' ? 'redstone' : recipe.output.item}`, id).toBe(reference.result.id)
      expect(recipe.output.count, id).toBe(1)
      expect(recipe.experience, id).toBe(reference.experience)
      expect(recipe.cookTimeSecs * 20, id).toBe(reference.cookingtime)
    }
  })

  it('matches every represented brewing input, reagent, and output against the golden', () => {
    expect(brewingCrosswalk).toHaveLength(8)
    expect(VANILLA_BREWING_RECIPES.map(({ id }) => id).sort()).toEqual(
      brewingCrosswalk.map(([id]) => `minecraft:${id}`).sort(),
    )
    for (const [id, goldenId] of brewingCrosswalk) {
      const recipe = VANILLA_BREWING_RECIPES.find((entry) => entry.id === `minecraft:${id}`)
      expect(recipe, id).toBeDefined()
      if (recipe === undefined) throw new Error(`Missing brewing recipe ${id}`)
      const reference = Schema.decodeUnknownSync(brewingGolden)(golden.recipe[`brewing/potion_${goldenId}`])
      expect(reference.input.item, id).toBe('minecraft:potion')
      expect(reference.input.potion_contents.potions, id).toBe(`minecraft:${potionIds[recipe.input]}`)
      expect(reference.reagent.item, id).toBe(`minecraft:${recipe.ingredient === 'redstone_dust' ? 'redstone' : recipe.ingredient}`)
      expect(reference.output.id, id).toBe('minecraft:potion')
      expect(reference.output.components['minecraft:potion_contents'].potion, id).toBe(`minecraft:${potionIds[recipe.output]}`)
    }
  })

  it('decodes all kernel-owned golden categories through Schema', () => {
    expect(keysOf(golden.biome)).toHaveLength(67)
    expect(keysOf(golden.block)).toHaveLength(1286)
    expect(golden.damageType).toHaveLength(51)
    expect(keysOf(golden.enchantment)).toHaveLength(43)
    expect(golden.item).toHaveLength(1658)
    expect(golden.mobEffect).toHaveLength(40)
    expect(keysOf(golden.recipe)).toHaveLength(2042)
    expect(keysOf(golden.tag)).toHaveLength(236)
  })

  it('matches the complete 26.3 id sets for the five regenerated categories', () => {
    const biomeIds = keysOf(golden.biome).map((id) => id.split('/').pop()?.replace('.json', '') ?? id)
    expect([...BIOME_TYPES].sort()).toEqual([...biomeIds].sort())
    expect([...DAMAGE_TYPE_NAMES].sort()).toEqual([...golden.damageType].sort())
    expect([...SUPPORTED_VANILLA_ENCHANTMENT_IDS].sort()).toEqual([...keysOf(golden.enchantment)].sort())
    expect([...STATUS_EFFECT_NAMES].sort()).toEqual([...golden.mobEffect].sort())
    const tagIds = [...VANILLA_ITEM_TAG_MEMBERSHIPS.keys()]
      .filter((tag) => tag !== '#minecraft:trim_templates')
      .map((tag) => tag.replace(/^#minecraft:/, ''))
    expect([...tagIds].sort()).toEqual([...keysOf(golden.tag)].sort())
  })

  it('keeps the generated kernel tables fresh', () => {
    const temporaryDirectory = mkdtempSync(join(tmpdir(), 'mc-kernel-vanilla-'))
    const generatedPath = join(temporaryDirectory, 'vanilla-26-3-generated.ts')
    try {
      execFileSync(process.execPath, [
        '--experimental-strip-types',
        join(process.cwd(), 'scripts', 'generate-vanilla-tables.ts'),
        '--output',
        generatedPath,
      ], { cwd: process.cwd(), stdio: 'pipe' })
      expect(readFileSync(generatedPath)).toEqual(readFileSync(join(process.cwd(), 'src', 'domain', 'world', 'vanilla-26-3-generated.ts')))
    } finally {
      rmSync(temporaryDirectory, { recursive: true, force: true })
    }
  })

  it('keeps block, item, and recipe ids within the intentionally divergent scope', () => {
    const blockExtensions = new Set(['sapling', 'pressure_plate', 'wheat_crop', 'potato_crop', 'nether_wart_crop', 'redstone_lamp_lit', 'end_portal_frame_filled', 'end_crystal', 'door', 'door_open', 'bed', 'nether_brick'])
    const itemExtensions = new Set(['end_portal_frame_filled', 'door', 'bed', 'redstone_dust', 'pressure_plate', 'sapling', 'water_bottle', 'awkward_potion', 'potion_of_swiftness', 'potion_of_poison', 'potion_of_regeneration', 'potion_of_healing', 'potion_of_swiftness_ii', 'potion_of_healing_ii', 'potion_of_swiftness_long', 'eye_of_ender', 'wool', 'gold_pickaxe', 'gold_shovel', 'gold_axe', 'gold_hoe', 'gold_sword', 'gold_helmet', 'gold_chestplate', 'gold_leggings', 'gold_boots'])
    const recipeExtensions = new Set(['bone_meal', 'oak_planks', 'coal_from_block', 'iron_from_block', 'diamond_from_block', 'redstone_from_block', 'lapis_from_block', 'emerald_from_block', 'amethyst_from_block', 'stone_button', 'purpur_slab', 'stone_slab', 'wool', 'sugar', 'eye_of_ender', 'door', 'bed', 'pressure_plate', 'gold_ingot', 'gold_shovel', 'gold_axe', 'gold_pickaxe', 'gold_hoe', 'gold_sword', 'gold_helmet', 'gold_chestplate', 'gold_leggings', 'gold_boots'])
    expect(BLOCK_TYPES.filter((id) => !blockExtensions.has(id)).every((id) => id === 'air' || id in golden.block)).toBe(true)
    expect(ITEM_TYPES.filter((id) => !itemExtensions.has(id)).every((id) => golden.item.includes(id))).toBe(true)
    expect(VANILLA_CRAFTING_RECIPES.every((recipe) => {
      const id = recipe.id.replace('minecraft:', '').replaceAll('-', '_')
      return recipeExtensions.has(id) || golden.recipe[id] !== undefined
    })).toBe(true)
    expect(BLOCK_TYPES).toHaveLength(137)
    expect(ITEM_TYPES).toHaveLength(323)
    expect(VANILLA_CRAFTING_RECIPES).toHaveLength(129)
  })

  it('keeps conformance catalog counts aligned with the exposed tables', () => {
    expect(conformanceCounts('block-registry-26-3', 'Block table contains')).toEqual([BLOCK_TYPES.length, keysOf(golden.block).length])
    expect(conformanceCounts('item-registry-26-3', 'Item table contains')).toEqual([ITEM_TYPES.length, golden.item.length])
    expect(conformanceCounts('recipe-types-26-3', 'Crafting table contains')).toEqual([VANILLA_CRAFTING_RECIPES.length, keysOf(golden.recipe).length])
  })

  it('matches enchantment max levels for every currently represented rule', () => {
    for (const rule of SUPPORTED_VANILLA_ENCHANTMENT_RULES) {
      const row = golden.enchantment[rule.id]
      if (typeof row !== 'object' || row === null || !('max_level' in row) || typeof row.max_level !== 'number') {
        throw new Error(`missing max_level in enchantment golden: ${rule.id}`)
      }
      expect(rule.maxLevel).toBe(row.max_level)
    }
  })

  it('matches golden enchantment targets for every item in the table', () => {
    const tagged = Schema.decodeUnknownSync(Schema.Record(Schema.String, Schema.Struct({ values: stringArray })))(golden.tag)
    const expand = (reference: string): ReadonlyArray<string> => {
      if (!reference.startsWith('#')) return [reference.replace('minecraft:', '')]
      const name = reference.replace('#minecraft:', '')
      const tag = tagged[name]
      if (tag === undefined) throw new Error(`missing item tag golden: ${name}`)
      return tag.values.flatMap(expand)
    }
    const vanillaName = (item: string): string =>
      item.replace(/^gold_(sword|axe|pickaxe|shovel|hoe|helmet|chestplate|leggings|boots)$/, 'golden_$1')
    const targets = Schema.Struct({ supported_items: Schema.String, primary_items: Schema.optionalKey(Schema.String) })
    const beyondVanilla: Readonly<Record<string, ReadonlyArray<string>>> = { fortune: ['shears'], silk_touch: ['shears'] }

    for (const rule of SUPPORTED_VANILLA_ENCHANTMENT_RULES) {
      const row = Schema.decodeUnknownSync(targets)(golden.enchantment[rule.id])
      const itemsOf = (reference: string): ReadonlyArray<string> => {
        const vanilla = new Set(expand(reference))
        return ITEM_TYPES.filter((item) => vanilla.has(vanillaName(item)) || beyondVanilla[rule.id]?.includes(item) === true)
      }
      expect(rule.applicableItems, rule.id).toStrictEqual(itemsOf(row.supported_items))
      expect(rule.primaryItems, rule.id).toStrictEqual(itemsOf(row.primary_items ?? row.supported_items))
    }
  })

  it('matches golden biome climate attributes for every regenerated biome', () => {
    for (const biome of BIOME_TYPES) {
      const row = golden.biome[`data/minecraft/worldgen/biome/${biome}.json`]
      if (typeof row !== 'object' || row === null || !('temperature' in row) || !('downfall' in row) ||
          !('has_precipitation' in row) || typeof row.temperature !== 'number' ||
          typeof row.downfall !== 'number' || typeof row.has_precipitation !== 'boolean') {
        throw new Error(`missing climate attributes in biome golden: ${biome}`)
      }
      const properties = propertiesOfBiomeType(biome)
      expect(properties.temperature).toBe(row.temperature)
      expect(properties.downfall).toBe(row.downfall)
      expect(properties.precipitation === 'none').toBe(!row.has_precipitation)
    }
  })
})
