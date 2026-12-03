import { db, today, type XpEvent } from '../db'
import { CHARACTER_TITLES, STAT_TITLES } from './titles'

// A light RPG layer: three stats grow with small acts of care. XP is never taken away.
export type Stat = 'nutrition' | 'exercise' | 'wisdom'
export { CHARACTER_TITLES }
export const STAT_ORDER: Stat[] = ['nutrition', 'exercise', 'wisdom']

export const STATS: Record<Stat, { name: string; letter: string; color: string }> = {
  nutrition: { name: 'Nutrition', letter: 'N', color: 'var(--nutrition)' },
  exercise: { name: 'Exercise', letter: 'E', color: 'var(--exercise)' },
  wisdom: { name: 'Wisdom', letter: 'W', color: 'var(--wisdom)' },
}

/**
 * Each action gives XP to one stat. `perDay` caps how often it counts each day, so the game
 * rewards steady care rather than overdoing it (no grinding workouts or water for points).
 */
export const ACTIONS = {
  // Nutrition: about 100 XP on a full day
  cook: { stat: 'nutrition', xp: 35, perDay: 2, label: 'Cooked a meal' },
  pantry: { stat: 'nutrition', xp: 2, perDay: 5, label: 'Stocked your kitchen' },
  brush: { stat: 'nutrition', xp: 5, perDay: 2, label: 'Brushed your teeth' },
  // Exercise: about 100 XP on a full day
  workout: { stat: 'exercise', xp: 50, perDay: 1, label: 'Finished a workout' },
  water: { stat: 'exercise', xp: 4, perDay: 8, label: 'Drank a glass of water' },
  // Wisdom: about 100 XP on a full day
  meditate: { stat: 'wisdom', xp: 25, perDay: 2, label: 'Sat in stillness' },
  journal: { stat: 'wisdom', xp: 25, perDay: 1, label: 'Wrote in your journal' },
  affirm: { stat: 'wisdom', xp: 5, perDay: 1, label: 'Spoke your affirmations' },
  // Daily quest bonus, one per stat (stat set per quest)
  quest: { stat: 'nutrition', xp: 20, perDay: 1, label: 'Completed a daily quest' },
} satisfies Record<string, { stat: Stat; xp: number; perDay: number; label: string }>
export type Action = keyof typeof ACTIONS

/**
 * XP needed to go from `level` to the next one. Steady daily care (about 60 XP a stat)
 * reaches level 5 in about 11 days, level 10 in about 6 weeks, level 20 in about 5 months.
 */
export const xpToNext = (level: number) => 100 + 40 * (level - 1)

export function levelFromXp(xp: number) {
  let level = 1, rest = xp
  while (rest >= xpToNext(level)) { rest -= xpToNext(level); level++ }
  return { level, into: rest, need: xpToNext(level) }
}

/** Every stat reaches its final title at this level, however many titles its list has. */
export const FINAL_TITLE_LEVEL = 30

/** Spreads a stat's titles evenly from level 1 to FINAL_TITLE_LEVEL. */
export const statTitle = (stat: Stat, level: number) => {
  const t = STAT_TITLES[stat]
  const step = (FINAL_TITLE_LEVEL - 1) / (t.length - 1)
  return t[Math.min(t.length - 1, Math.floor((level - 1) / step + 1e-9))]
}

/** Character level rises as the three stats rise together. */
export function characterLevel(levels: Record<Stat, number>) {
  const level = levels.nutrition + levels.exercise + levels.wisdom - 2
  return { level, title: CHARACTER_TITLES[Math.min(CHARACTER_TITLES.length - 1, Math.floor((level - 1) / 4))] }
}

export function totals(events: XpEvent[]): Record<Stat, number> {
  const t: Record<Stat, number> = { nutrition: 0, exercise: 0, wisdom: 0 }
  for (const e of events) t[e.stat] += e.xp
  return t
}

// ---- Daily quests: one per stat, rotating each day ----
export interface Quest { id: string; stat: Stat; action: Action; count: number; text: string; to: string }
const QUESTS: Quest[] = [
  { id: 'q-cook', stat: 'nutrition', action: 'cook', count: 1, text: 'Cook any recipe', to: '/nutrition' },
  { id: 'q-pantry', stat: 'nutrition', action: 'pantry', count: 5, text: 'Add 5 foods to your kitchen', to: '/nutrition' },
  { id: 'q-cook2', stat: 'nutrition', action: 'cook', count: 2, text: 'Cook two meals today', to: '/nutrition' },
  { id: 'q-brush', stat: 'nutrition', action: 'brush', count: 2, text: 'Brush your teeth morning and night', to: '/nutrition' },
  { id: 'q-workout', stat: 'exercise', action: 'workout', count: 1, text: 'Finish one gentle workout', to: '/exercise' },
  { id: 'q-water', stat: 'exercise', action: 'water', count: 6, text: 'Drink 6 glasses of water', to: '/exercise' },
  { id: 'q-meditate', stat: 'wisdom', action: 'meditate', count: 1, text: 'Sit in stillness once', to: '/wisdom' },
  { id: 'q-meditate2', stat: 'wisdom', action: 'meditate', count: 2, text: 'Meditate morning and evening', to: '/wisdom' },
  { id: 'q-journal', stat: 'wisdom', action: 'journal', count: 1, text: 'Write one journal entry', to: '/wisdom' },
  { id: 'q-affirm', stat: 'wisdom', action: 'affirm', count: 1, text: 'Speak your affirmations', to: '/wisdom' },
]

export function questsFor(date: string): Quest[] {
  const n = Math.floor(Date.parse(date) / 864e5)
  return STAT_ORDER.map((s, i) => {
    const pool = QUESTS.filter(q => q.stat === s)
    return pool[(n + i) % pool.length]
  })
}

export const questProgress = (q: Quest, todays: XpEvent[]) =>
  Math.min(q.count, todays.filter(e => e.action === q.action).length)

// ---- Badges: milestones, never penalties ----
export interface Badge { id: string; name: string; hint: string; earned: boolean }
export function badges(events: XpEvent[]): Badge[] {
  const has = (a: Action) => events.some(e => e.action === a)
  const days = new Map<string, Set<Stat>>()
  for (const e of events) { if (!days.has(e.date)) days.set(e.date, new Set()); days.get(e.date)!.add(e.stat) }
  const t = totals(events)
  return [
    { id: 'b-first-meal', name: 'First Meal', hint: 'Cook your first recipe', earned: has('cook') },
    { id: 'b-first-move', name: 'First Move', hint: 'Finish your first workout', earned: has('workout') },
    { id: 'b-first-stillness', name: 'First Stillness', hint: 'Finish your first meditation', earned: has('meditate') },
    { id: 'b-first-page', name: 'First Page', hint: 'Write your first journal entry', earned: has('journal') },
    { id: 'b-new-day', name: 'N.E.W. Day', hint: 'Grow all three stats in one day', earned: [...days.values()].some(s => s.size === 3) },
    { id: 'b-seven-days', name: 'Seven Days', hint: 'Show up on any 7 days', earned: days.size >= 7 },
    { id: 'b-level-5', name: 'Rising', hint: 'Reach level 5 in any stat', earned: STAT_ORDER.some(s => levelFromXp(t[s]).level >= 5) },
  ]
}

// ---- Awarding XP ----
export interface Gain { stat: Stat; xp: number; label: string; levelUp?: number }
const listeners = new Set<(g: Gain) => void>()
export const onGain = (fn: (g: Gain) => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }

/** Records XP for an action if today's cap allows. Also completes any daily quest this finishes. */
export async function award(action: Action, statOverride?: Stat): Promise<Gain | null> {
  const def = ACTIONS[action]
  const stat = statOverride ?? def.stat
  const date = today()
  const todays = await db.xp.where('date').equals(date).toArray()
  if (todays.filter(e => e.action === action && e.stat === stat).length >= def.perDay) return null

  const before = levelFromXp(totals(await db.xp.toArray())[stat]).level
  await db.xp.add({ date, stat, action, xp: def.xp, at: Date.now() })
  const after = levelFromXp(totals(await db.xp.toArray())[stat]).level
  const gain: Gain = { stat, xp: def.xp, label: def.label, levelUp: after > before ? after : undefined }
  listeners.forEach(l => l(gain))

  if (action !== 'quest') {
    const nowToday = [...todays, { date, stat, action, xp: def.xp, at: 0 }]
    for (const q of questsFor(date)) {
      const done = questProgress(q, nowToday) >= q.count
      const already = todays.some(e => e.action === 'quest' && e.stat === q.stat)
      if (q.action === action && done && !already) await award('quest', q.stat)
    }
  }
  return gain
}

/**
 * Water XP follows the most glasses reached today, not taps: each glass counts once a day,
 * so untapping and retapping never earns XP twice. Capped at 8 by the action's daily limit.
 */
export async function awardNewGlasses(glassesNow: number) {
  const earned = await db.xp.where('date').equals(today()).filter(e => e.action === 'water').count()
  const owed = Math.min(glassesNow, ACTIONS.water.perDay) - earned
  for (let n = 0; n < owed; n++) await award('water')
}

/** Brushing XP follows how many of today's two brushings are checked, so unchecking and rechecking earns nothing extra. */
export async function awardBrushing(checkedNow: number) {
  const earned = await db.xp.where('date').equals(today()).filter(e => e.action === 'brush').count()
  for (let n = 0; n < Math.min(checkedNow, ACTIONS.brush.perDay) - earned; n++) await award('brush')
}
