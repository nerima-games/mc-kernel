/**
 * Display names for the 40 status effects.
 *
 * The ten effects the game can hand to a player (decision 70 §X10) use the
 * Japanese names of that table, which differ from the vanilla lang file in five
 * places (`speed`, `instant_health`, `regeneration`, `slowness`,
 * `instant_damage`). The other thirty keep the vanilla `ja_jp` names. English
 * names are the vanilla `en_us` names.
 */
import { Brand } from 'effect'
import type { StatusEffectName } from '../entity/status-effect-data.js'
import type { DisplayName, DisplayNames } from './display-name-naming.js'

const brandDisplayName = Brand.nominal<DisplayName>()

const names = (en: string, ja: string): DisplayNames => ({
  en: brandDisplayName(en),
  ja: brandDisplayName(ja),
})

export const STATUS_EFFECT_DISPLAY_NAMES: Readonly<Record<StatusEffectName, DisplayNames>> = Object.freeze({
  speed: names('Speed', '俊敏'),
  slowness: names('Slowness', '鈍化'),
  haste: names('Haste', '採掘速度上昇'),
  mining_fatigue: names('Mining Fatigue', '採掘速度低下'),
  strength: names('Strength', '攻撃力上昇'),
  instant_health: names('Instant Health', '治癒'),
  instant_damage: names('Instant Damage', '負傷'),
  jump_boost: names('Jump Boost', '跳躍力上昇'),
  nausea: names('Nausea', '吐き気'),
  regeneration: names('Regeneration', '再生'),
  resistance: names('Resistance', '耐性'),
  fire_resistance: names('Fire Resistance', '火炎耐性'),
  water_breathing: names('Water Breathing', '水中呼吸'),
  invisibility: names('Invisibility', '透明化'),
  blindness: names('Blindness', '盲目'),
  night_vision: names('Night Vision', '暗視'),
  hunger: names('Hunger', '空腹'),
  weakness: names('Weakness', '弱体化'),
  poison: names('Poison', '毒'),
  wither: names('Wither', '衰弱'),
  health_boost: names('Health Boost', '体力増強'),
  absorption: names('Absorption', '衝撃吸収'),
  saturation: names('Saturation', '満腹度回復'),
  glowing: names('Glowing', '発光'),
  levitation: names('Levitation', '浮遊'),
  luck: names('Luck', '幸運'),
  unluck: names('Bad Luck', '不運'),
  slow_falling: names('Slow Falling', '落下速度低下'),
  conduit_power: names('Conduit Power', 'コンジットパワー'),
  dolphins_grace: names('Dolphin\'s Grace', 'イルカの好意'),
  bad_omen: names('Bad Omen', '不吉な予感'),
  hero_of_the_village: names('Hero of the Village', '村の英雄'),
  darkness: names('Darkness', '暗闇'),
  trial_omen: names('Trial Omen', '試練の予感'),
  raid_omen: names('Raid Omen', '襲撃の予感'),
  wind_charged: names('Wind Charged', '蓄風'),
  weaving: names('Weaving', '巣張り'),
  oozing: names('Oozing', '滲出'),
  infested: names('Infested', '虫食い'),
  breath_of_the_nautilus: names('Breath of the Nautilus', 'オウムガイの息吹'),
})
