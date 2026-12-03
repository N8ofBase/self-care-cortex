import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getItem } from '../content'
import type { Meditation, MeditationStep } from '../content/types'
import { award } from '../lib/rpg'
import { MEDITATION_AUDIO, MUSIC_TRACKS } from '../content/media'
import { useCountdown } from '../hooks/useCountdown'

// Speak steps stay on screen long enough to read slowly (about 2.5 words per second, at least 6s).
const readSeconds = (text: string) => Math.max(6, Math.round(text.split(/\s+/).length / 2.5))

export default function MeditationPlayer() {
  const { id = '' } = useParams()
  const m = getItem<Meditation>(id)
  const steps = useMemo(() => (m?.type === 'meditation'
    ? m.sections.flatMap(s => s.steps.map(st => ({ section: s.name, step: st as MeditationStep }))) : []), [m])
  const [i, setI] = useState(-1)
  const [listening, setListening] = useState(false)
  const [music, setMusic] = useState<string>('')
  const musicRef = useRef<HTMLAudioElement>(null)
  const recording = MEDITATION_AUDIO[id]
  const [paused, setPaused] = useState(false)
  const cur = steps[i]
  const secs = cur ? (cur.step.kind === 'pause' ? cur.step.seconds : readSeconds(cur.step.text)) : undefined
  useCountdown(secs, i >= 0 && !listening && !paused && !!cur, i, () => setI(n => n + 1))
  const finished = steps.length > 0 && i >= steps.length
  useEffect(() => {
    const a = musicRef.current
    if (!a) return
    a.volume = 0.25
    if (i >= 0 && !paused && !finished) a.play().catch(() => {}); else a.pause()
  }, [i, paused, finished, music])
  useEffect(() => { if (finished) award('meditate') }, [finished])

  if (!m || m.type !== 'meditation') return <p>Meditation not found. <Link to="/wisdom">Back</Link></p>

  if (i < 0) return (
    <article className="stack">
      <Link to="/wisdom" className="back">← Wisdom</Link>
      <h1>{m.title}</h1>
      <p>{m.summary}</p>
      <p className="muted">{m.duration_minutes} minutes. The words will move on by themselves.</p>
      {MUSIC_TRACKS.length > 0 && (
        <label className="stack-sm small">Soft music (optional)
          <select value={music} onChange={e => setMusic(e.target.value)}>
            <option value="">None</option>
            {MUSIC_TRACKS.map(t => <option key={t.id} value={t.src}>{t.title}</option>)}
          </select>
        </label>
      )}
      {recording && <button className="btn wide" onClick={() => { setListening(true); setI(0) }}>Listen{recording.narrator ? ` with ${recording.narrator}` : ''}</button>}
      <button className={`btn wide ${recording ? 'ghost' : ''}`} onClick={() => setI(0)}>{recording ? 'Read along' : 'Begin'}</button>
    </article>
  )

  if (i >= steps.length) {
    return (
      <article className="stack center still">
        {m.closing_line && <p className="affirmation">{m.closing_line}</p>}
        <p className="xp-earned wisdom">+25 Wisdom XP</p>
        <Link to="/" className="btn wide">Return home</Link>
      </article>
    )
  }

  if (listening && recording) return (
    <article className="stack center still">
      <p className="eyebrow">{m.title}</p>
      <audio src={recording.src} controls autoPlay onEnded={() => setI(steps.length)} />
      <p className="muted small">Close your eyes and let the voice guide you.</p>
    </article>
  )

  return (
    <article className="stack center still" onClick={() => setPaused(!paused)}>
      {music && <audio ref={musicRef} src={music} loop />}
      <p className="eyebrow">{cur.section}</p>
      <p key={i} className="fade meditation-text">{cur.step.kind === 'speak' ? cur.step.text : '· · ·'}</p>
      <p className="muted small">{paused ? 'Paused. Tap to continue.' : 'Tap anywhere to pause.'}</p>
    </article>
  )
}
