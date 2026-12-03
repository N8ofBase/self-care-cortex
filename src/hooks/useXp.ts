import { db, type XpEvent } from '../db'
import { useLive } from './useLive'
import { levelFromXp, STAT_ORDER, totals, type Stat } from '../lib/rpg'

/** Live XP log plus each stat's level, for any screen that shows progress. */
export function useXp() {
  const events = useLive<XpEvent[]>(() => db.xp.toArray(), [], [])
  const t = totals(events)
  const stats = Object.fromEntries(STAT_ORDER.map(s => [s, { xp: t[s], ...levelFromXp(t[s]) }])) as
    Record<Stat, { xp: number; level: number; into: number; need: number }>
  return { events, stats }
}
