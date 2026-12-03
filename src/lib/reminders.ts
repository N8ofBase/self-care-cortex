import type { DayLog } from '../db'

export interface Nudge { id: string; text: string; to: string }

/**
 * Gentle, in-app reminders based on the time of day. Shown on Home while the app is open;
 * background notifications come later with the Capacitor build.
 */
export function nudgesFor(day: DayLog | undefined, now = new Date()): Nudge[] {
  const h = now.getHours()
  const out: Nudge[] = []
  if (h >= 5 && h < 12 && !day?.brushAm) out.push({ id: 'n-brush-am', text: 'Good morning. A fresh start: brush your teeth.', to: '/nutrition' })
  if (h >= 19 && !day?.brushPm) out.push({ id: 'n-brush-pm', text: 'Winding down? Brush your teeth before bed.', to: '/nutrition' })
  const water = day?.water ?? 0
  const expected = Math.min(8, Math.max(0, Math.floor((h - 7) / 1.75)))
  if (h >= 9 && h < 21 && water < expected) out.push({ id: 'n-water', text: `A glass of water might feel good now (${water} of 8 so far).`, to: '/exercise' })
  return out
}
