/** Picks a stable item for today so the app feels fresh each day but steady within a day. */
export function pickForToday<T>(items: T[], salt = 0): T | undefined {
  if (!items.length) return undefined
  const d = new Date()
  const dayNumber = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5)
  return items[(dayNumber + salt) % items.length]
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
