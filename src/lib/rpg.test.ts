import { describe, expect, it } from 'vitest'
import { badges, characterLevel, FINAL_TITLE_LEVEL, levelFromXp, questsFor, statTitle, xpToNext } from './rpg'
import { STAT_TITLES } from './titles'

describe('rpg', () => {
  it('levels up on a gentle curve', () => {
    expect(levelFromXp(0)).toEqual({ level: 1, into: 0, need: xpToNext(1) })
    expect(levelFromXp(100).level).toBe(2)
    expect(levelFromXp(99).level).toBe(1)
    expect(levelFromXp(640).level).toBe(5)
  })
  it('gives one quest per stat each day', () => {
    const q = questsFor('2026-12-03')
    expect(q.map(x => x.stat)).toEqual(['nutrition', 'exercise', 'wisdom'])
    expect(questsFor('2026-12-04')).not.toEqual(q)
  })
  it('names titles and character level', () => {
    expect(statTitle('wisdom', 1)).toBe('Listener')
    for (const s of ['nutrition', 'exercise', 'wisdom'] as const) {
      const t = STAT_TITLES[s]
      expect(statTitle(s, FINAL_TITLE_LEVEL)).toBe(t.at(-1))
      expect(statTitle(s, FINAL_TITLE_LEVEL - 1)).not.toBe(t.at(-1))
    }
    expect(characterLevel({ nutrition: 1, exercise: 1, wisdom: 1 }).level).toBe(1)
  })
  it('awards the N.E.W. Day badge when all three grow in one day', () => {
    const ev = (stat: 'nutrition' | 'exercise' | 'wisdom') => ({ date: '2026-12-03', stat, action: 'x', xp: 5, at: 0 })
    expect(badges([ev('nutrition'), ev('exercise'), ev('wisdom')]).find(b => b.id === 'b-new-day')?.earned).toBe(true)
    expect(badges([]).every(b => !b.earned)).toBe(true)
  })
})
