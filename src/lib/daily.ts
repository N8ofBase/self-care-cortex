/** A small string hash (FNV-1a), so each day and salt gives a different, repeatable number. */
function hash(text: string): number {
  let h = 2166136261
  for (let n = 0; n < text.length; n++) { h ^= text.charCodeAt(n); h = Math.imul(h, 16777619) }
  return h >>> 0
}

/**
 * Picks a random-looking item for today: a fresh surprise each day, but steady within a day.
 * `salt` gives a different pick from the same list (for example, "show another").
 */
export function pickForToday<T>(items: T[], salt = 0, date = new Date()): T | undefined {
  if (!items.length) return undefined
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}:${salt}`
  return items[hash(key) % items.length]
}

/** Today's random order of a list, so "show another" walks through every item before repeating. */
export function shuffleForToday<T>(items: T[], date = new Date()): T[] {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
  return [...items].map((x, n) => ({ x, k: hash(`${key}:${n}`) })).sort((a, b) => a.k - b.k).map(o => o.x)
}

export const JOURNAL_PROMPTS = [
  'What is one small thing that felt good today?',
  'Where did you notice kindness, given or received?',
  'What would you like to let go of tonight?',
  'What is your body asking for right now?',
  'What are you grateful for in this moment?',
  'When did you feel most like yourself today?',
  'What is one gentle hope you hold for tomorrow?',
]
