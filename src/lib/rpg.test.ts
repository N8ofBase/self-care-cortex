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

import { weekStart, weeklyGoalsFor, weeklyProgress, newWeeks } from './rpg'
import type { XpEvent } from '../db'

describe('weekly goals', () => {
  const ev = (date: string, action: string, stat: XpEvent['stat'] = 'nutrition'): XpEvent => ({ date, action, stat, xp: 1, at: 0 })
  it('weeks run Monday to Sunday', () => {
    expect(weekStart('2026-12-03')).toBe('2026-11-30') // Thursday
    expect(weekStart('2026-11-30')).toBe('2026-11-30') // Monday
    expect(weekStart('2026-12-06')).toBe('2026-11-30') // Sunday
    expect(weekStart('2027-01-01')).toBe('2026-12-28') // across a year
  })
  it('gives one goal per stat, changing week to week', () => {
    const a = weeklyGoalsFor('2026-11-30'), b = weeklyGoalsFor('2026-12-07')
    expect(a.map(g => g.stat)).toEqual(['nutrition', 'exercise', 'wisdom'])
    expect(a.map(g => g.id)).not.toEqual(b.map(g => g.id))
  })
  it('counts days that reach the daily minimum', () => {
    const g = weeklyGoalsFor('2026-11-30').find(x => x.measure === 'days') ?? { id: 'x', stat: 'exercise' as const, action: 'water' as const, measure: 'days' as const, min: 8, count: 4, text: '', to: '' }
    const goal = { ...g, action: 'water' as const, min: 8, count: 4 }
    const week = [...Array(8)].map(() => ev('2026-12-01', 'water')).concat([...Array(7)].map(() => ev('2026-12-02', 'water')))
    expect(weeklyProgress(goal, week)).toBe(1) // 8 glasses on Tuesday counts; 7 on Wednesday doesn't yet
  })
  it('a N.E.W. week needs all three weekly goals', () => {
    expect(newWeeks([ev('2026-12-01', 'weekly', 'nutrition'), ev('2026-12-03', 'weekly', 'exercise')])).toEqual([])
    expect(newWeeks([ev('2026-12-01', 'weekly', 'nutrition'), ev('2026-12-03', 'weekly', 'exercise'), ev('2026-12-06', 'weekly', 'wisdom')])).toEqual(['2026-11-30'])
  })
})
