import { useEffect, useState } from 'react'
import { onGain, STATS, type Gain } from '../lib/rpg'

/** A small, quiet note when XP is earned; a warmer one on level-up. */
export default function XpToast() {
  const [gain, setGain] = useState<Gain | null>(null)
  useEffect(() => onGain(g => setGain(g)), [])
  useEffect(() => {
    if (!gain) return
    const t = setTimeout(() => setGain(null), gain.levelUp ? 3500 : 2000)
    return () => clearTimeout(t)
  }, [gain])
  if (!gain) return null
  const s = STATS[gain.stat]
  return (
    <div className={`toast ${gain.stat} ${gain.levelUp ? 'levelup' : ''}`} role="status" aria-live="polite">
      {gain.levelUp
        ? <><strong>{s.name} rose to level {gain.levelUp}</strong><span>Steady care, beautifully done.</span></>
        : <><strong>+{gain.xp} {s.name}</strong><span>{gain.label}</span></>}
    </div>
  )
}
