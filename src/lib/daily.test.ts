import { describe, expect, it } from 'vitest'
import { pickForToday, shuffleForToday } from './daily'

const items = Array.from({ length: 50 }, (_, n) => n)

describe('daily picks', () => {
  it('stays the same within a day', () => {
    expect(pickForToday(items, 0, new Date(2026, 11, 3, 7))).toBe(pickForToday(items, 0, new Date(2026, 11, 3, 22)))
  })
  it('changes from day to day, without a fixed step', () => {
    const picks = Array.from({ length: 10 }, (_, d) => pickForToday(items, 0, new Date(2026, 11, 1 + d))!)
    expect(new Set(picks).size).toBeGreaterThan(6)
    const steps = new Set(picks.slice(1).map((p, n) => (p - picks[n] + 50) % 50))
    expect(steps.size).toBeGreaterThan(1) // not a plain rotation
  })
  it('shuffles every item exactly once', () => {
    const s = shuffleForToday(items, new Date(2026, 11, 3))
    expect([...s].sort((a, b) => a - b)).toEqual(items)
    expect(s).not.toEqual(items)
  })
})
