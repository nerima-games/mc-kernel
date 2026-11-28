import { describe, expect, it } from 'vitest'

import { STATUS_EFFECT_DISPLAY_NAMES } from '../src/domain/display-name/status-effect-display-name-data'
import { STATUS_EFFECT_NAMES, type StatusEffectName } from '../src/domain/entity/status-effect-data'

// Decision 70 §X10: the effects the game can hand to a player, with the names its table gives.
const X10_JAPANESE_NAMES = [
  ['speed', '俊敏'],
  ['instant_health', '治癒'],
  ['regeneration', '再生'],
  ['absorption', '衝撃吸収'],
  ['poison', '毒'],
  ['slowness', '鈍化'],
  ['weakness', '弱体化'],
  ['instant_damage', '負傷'],
  ['levitation', '浮遊'],
  ['hunger', '空腹'],
] as const satisfies ReadonlyArray<readonly [StatusEffectName, string]>

describe('status effect display names', () => {
  it('names exactly the 40 existing effects, so none was dropped or added', () => {
    expect(STATUS_EFFECT_NAMES).toHaveLength(40)
    expect(Object.keys(STATUS_EFFECT_DISPLAY_NAMES).sort()).toStrictEqual([...STATUS_EFFECT_NAMES].sort())
  })

  it('uses the Japanese names of the §X10 table for its ten effects', () => {
    expect(X10_JAPANESE_NAMES).toHaveLength(10)
    for (const [effect, ja] of X10_JAPANESE_NAMES) {
      expect(STATUS_EFFECT_DISPLAY_NAMES[effect].ja, effect).toBe(ja)
    }
  })

  it('gives every effect trimmed, non-empty English and Japanese names', () => {
    for (const effect of STATUS_EFFECT_NAMES) {
      const { en, ja } = STATUS_EFFECT_DISPLAY_NAMES[effect]
      expect(en.trim(), effect).toBe(en)
      expect(ja.trim(), effect).toBe(ja)
      expect(en.length, effect).toBeGreaterThan(0)
      expect(ja.length, effect).toBeGreaterThan(0)
    }
  })

  it('keeps one Japanese name per effect, so the effect list shows no two alike', () => {
    expect(new Set(STATUS_EFFECT_NAMES.map((effect) => STATUS_EFFECT_DISPLAY_NAMES[effect].ja)).size).toBe(40)
  })

  it('keeps the vanilla English and Japanese names outside the table', () => {
    expect(STATUS_EFFECT_DISPLAY_NAMES.haste).toEqual({ en: 'Haste', ja: '採掘速度上昇' })
    expect(STATUS_EFFECT_DISPLAY_NAMES.dolphins_grace.en).toBe("Dolphin's Grace")
    expect(STATUS_EFFECT_DISPLAY_NAMES.unluck.en).toBe('Bad Luck')
  })
})
