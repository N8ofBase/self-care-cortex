/**
 * Mood colors for the cosmic loop. The source video is blue (about 218°), so each mood
 * rotates the hue toward its own color. CSS filters keep it to one small video file.
 */
export interface Mood { id: string; label: string; filter: string }

export const MOODS: Mood[] = [
  { id: 'de-stress', label: 'De-stress', filter: 'hue-rotate(-80deg) saturate(.9)' },        // soft green
  { id: 'focus', label: 'Focus', filter: 'hue-rotate(-40deg) saturate(1.1)' },              // clear teal
  { id: 'energy', label: 'Energy', filter: 'hue-rotate(178deg) saturate(1.3) brightness(1.05)' }, // warm orange
  { id: 'gratitude', label: 'Gratitude', filter: 'hue-rotate(193deg) saturate(1.3) brightness(1.1)' },      // gold
  { id: 'balance', label: 'Balance', filter: 'hue-rotate(62deg) saturate(1.1)' },           // violet
  { id: 'virtues', label: 'Virtues', filter: 'hue-rotate(100deg) saturate(1.05)' },         // rose
  { id: 'sleep', label: 'Sleep', filter: 'hue-rotate(28deg) saturate(.85) brightness(.75)' }, // deep indigo
  { id: 'astral', label: 'Astral', filter: 'none' },                                        // the original blue
  { id: 'stillness', label: 'Stillness', filter: 'saturate(.8)' },
]

export const moodOf = (theme: string): Mood | undefined => MOODS.find(m => m.id === theme)
