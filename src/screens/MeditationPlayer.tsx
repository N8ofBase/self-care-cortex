import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getItem } from '../content'
import type { Meditation, MeditationStep } from '../content/types'
import { award } from '../lib/rpg'
import { MEDITATION_AUDIO, MUSIC_TRACKS, captionAt, sectionAt, trackSrc, type Recording } from '../content/media'
import { useCountdown } from '../hooks/useCountdown'
import CosmicBackdrop from '../components/CosmicBackdrop'
import { MOODS, moodOf } from '../lib/moods'
import { createTones, toneFor, type TonePlayer } from '../lib/tones'
import { GUIDED_VOICE } from '../content/voices'
import { loadVoice } from '../lib/voiceCache'

// Speak steps stay on screen long enough to read slowly (about 2.5 words per second, at least 6s).
const readSeconds = (text: string) => Math.max(6, Math.round(text.split(/\s+/).length / 2.5))

export default function MeditationPlayer() {
  const { id = '' } = useParams()
  const m = getItem<Meditation>(id)
  const steps = useMemo(() => (m?.type === 'meditation'
    ? m.sections.flatMap(s => s.steps.map(st => ({ section: s.name, step: st as MeditationStep }))) : []), [m])
  const [i, setI] = useState(-1)
  const [listening, setListening] = useState(false)
  // The meditation's own track (spec v2 music.track_id) plays by default.
  const ownTrack = m?.type === 'meditation' && m.music?.track_id ? trackSrc(m.music.track_id) : ''
  // With no track of its own, a meditation plays soft solfeggio tones tuned to its script.
  const [music, setMusic] = useState<string>(ownTrack || 'tones')
  const musicRef = useRef<HTMLAudioElement>(null)
  const tonesRef = useRef<TonePlayer | undefined>(undefined)
  const tone = useMemo(() => (m?.type === 'meditation' ? toneFor(m) : undefined), [m])
  const recorded = MEDITATION_AUDIO[id]
  // Nate's own recording comes first; otherwise a gentle generated voice can read it.
  const guided = recorded ? undefined : GUIDED_VOICE[id]
  const recording = recorded ?? guided
  // A guided voice downloads once (then stays for offline); it starts loading on the start screen.
  const [voiceUrl, setVoiceUrl] = useState<string>()
  const [voiceProgress, setVoiceProgress] = useState(0)
  useEffect(() => {
    if (!guided) return
    let live = true
    loadVoice(guided.src, p => live && setVoiceProgress(p)).then(u => live && setVoiceUrl(u))
    return () => { live = false }
  }, [guided])
  const [paused, setPaused] = useState(false)
  const [visuals, setVisuals] = useState(true)
  // The loop takes the meditation's mood color by default; people can pick another.
  const [moodId, setMoodId] = useState(() => (m?.type === 'meditation' && moodOf(m.theme)?.id) || 'astral')
  const tint = moodOf(moodId)?.filter
  const cur = steps[i]
  const secs = cur ? (cur.step.kind === 'pause' ? cur.step.seconds : readSeconds(cur.step.text)) : undefined
  useCountdown(secs, i >= 0 && !listening && !paused && !!cur, i, () => setI(n => n + 1))
  const finished = steps.length > 0 && i >= steps.length
  useEffect(() => {
    const a = musicRef.current
    if (!a) return
    a.volume = listening ? 0.2 : 0.35 // music sits under the voice
    if (i >= 0 && !paused && !finished && !(listening && recording?.musicIncluded)) a.play().catch(() => {}); else a.pause()
  }, [i, paused, finished, music, listening, recording])
  useEffect(() => { if (finished) award('meditate') }, [finished])
  // Tones follow pause and stop at the end; they start from the Begin tap (browsers need a tap for sound).
  useEffect(() => {
    const t = tonesRef.current
    if (!t) return
    if (finished) { t.stop(); tonesRef.current = undefined } else if (paused) t.pause(); else if (i >= 0) t.play()
  }, [paused, finished, i])
  useEffect(() => () => tonesRef.current?.stop(), [])
  const begin = (listen: boolean) => {
    if (music === 'tones' && tone && !(listen && recording?.musicIncluded)) {
      tonesRef.current = createTones(tone); tonesRef.current?.play()
    }
    setListening(listen); setI(0)
  }

  if (!m || m.type !== 'meditation') return <p>Meditation not found. <Link to="/wisdom">Back</Link></p>

  if (i < 0) return (
    <article className="stack">
      <Link to="/wisdom" className="back">← Wisdom</Link>
      <h1>{m.title}</h1>
      <p>{m.summary}</p>
      {m.intention && <p className="intention">{m.intention}</p>}
      {recorded && <p className="muted">{m.duration_minutes} minutes. The words will move on by themselves.</p>}
      {guided && <p className="muted"><strong>Guided voice{music === 'tones' ? ' & tones' : ''}.</strong> A gentle voice reads it to you{music === 'tones' && tone ? ` over a soft ${tone.hz} Hz tone` : ''}, about {Math.round(guided.seconds / 60)} minutes. Or read along at your own pace.</p>}
      {!recording && <p className="muted"><strong>Tones only · read along.</strong> No voice recording yet. The words move on by themselves over {m.duration_minutes} minutes{music === 'tones' && tone ? `, while a soft ${tone.hz} Hz tone pulses beneath them` : ''}.</p>}
      {tone && (
        <label className="stack-sm small">Sound
          <select value={music} onChange={e => setMusic(e.target.value)}>
            <option value="tones">Solfeggio tones ({tone.hz} Hz, pulsing)</option>
            <option value="">Silence</option>
            {ownTrack && !MUSIC_TRACKS.some(t => t.src === ownTrack) && <option value={ownTrack}>This meditation's music</option>}
            {MUSIC_TRACKS.map(t => <option key={t.id} value={t.src}>{t.title}{t.src === ownTrack ? " (this meditation's music)" : ''}</option>)}
          </select>
        </label>
      )}
      <label className="toggle small">
        <input type="checkbox" checked={visuals} onChange={e => setVisuals(e.target.checked)} />
        Cosmic visuals in the background
      </label>
      {visuals && (
        <div className="stack-sm small">Color of the sky
          <div className="chips" role="radiogroup" aria-label="Color of the sky">
            {MOODS.filter(x => x.id !== 'stillness').map(x => (
              <button key={x.id} role="radio" aria-checked={moodId === x.id} className={`chip mood-chip ${moodId === x.id ? 'on' : ''}`} onClick={() => setMoodId(x.id)}>
                <span className="swatch" style={{ filter: x.filter === 'none' ? undefined : x.filter }} />{x.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {recorded && <button className="btn wide" onClick={() => begin(true)}>Listen{recorded.narrator ? ` with ${recorded.narrator}` : ''}</button>}
      {guided && (
        <button className="btn wide" onClick={() => begin(true)} disabled={!voiceUrl}>
          {voiceUrl ? 'Listen to the guided voice' : `Preparing the voice${voiceProgress ? ` · ${Math.round(voiceProgress * 100)}%` : '…'}`}
        </button>
      )}
      <button className={`btn wide ${recording ? 'ghost' : ''}`} onClick={() => begin(false)}>{recording ? 'Read along' : 'Begin'}</button>
    </article>
  )

  if (i >= steps.length) {
    return (
      <article className={`stack center still ${visuals ? 'immersive' : ''}`}>
        {visuals && <CosmicBackdrop tint={tint} />}
        {m.closing_line && <p className="affirmation">{m.closing_line}</p>}
        <p className="xp-earned wisdom">+25 Wisdom XP</p>
        <Link to="/" className="btn wide">Return home</Link>
      </article>
    )
  }

  const musicEl = music && music !== 'tones' ? <audio ref={musicRef} src={music} loop preload="auto" /> : null

  if (listening && recording) return (
    <article className={`stack center still ${visuals ? 'immersive' : ''}`}>
      {visuals && <CosmicBackdrop tint={tint} paused={paused} />}
      {!recording.musicIncluded && musicEl}
      <ListenView title={m.title} recording={recording} src={guided ? voiceUrl : undefined} paused={paused} setPaused={setPaused} onEnd={() => setI(steps.length)} />
    </article>
  )

  return (
    <article className={`stack center still ${visuals ? 'immersive' : ''}`} onClick={() => setPaused(!paused)}>
      {visuals && <CosmicBackdrop paused={paused} tint={tint} />}
      {musicEl}
      <div className="focus">
        <p className="eyebrow">{cur.section}</p>
        <p key={i} className="fade meditation-text">{cur.step.kind === 'speak' ? cur.step.text : '· · ·'}</p>
      </div>
      <PlayerBar paused={paused} />
    </article>
  )
}

const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

/** Plays a recording with its words appearing in time with the voice. Tap anywhere to pause. */
function ListenView({ title, recording, src, paused, setPaused, onEnd }: {
  title: string; recording: Recording; src?: string; paused: boolean; setPaused: (p: boolean) => void; onEnd: () => void
}) {
  const ref = useRef<HTMLAudioElement>(null)
  const [t, setT] = useState(0)
  const [length, setLength] = useState(0)
  useEffect(() => {
    const a = ref.current
    if (!a) return
    if (paused) a.pause(); else a.play().catch(() => setPaused(true)) // a blocked autoplay shows as paused
  }, [paused, setPaused])
  const captions = recording.captions ?? []
  const line = captionAt(captions, t)
  const section = sectionAt(captions, t) ?? title
  return (
    <div className="listen" onClick={() => setPaused(!paused)}>
      <audio ref={ref} src={src ?? recording.src} preload="auto"
        onTimeUpdate={e => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={e => setLength(e.currentTarget.duration)}
        onEnded={onEnd} />
      <div className="focus">
        <p className="eyebrow">{section}</p>
        {captions.length
          ? <p key={line?.start ?? 'quiet'} className="fade meditation-text">{line ? line.text : '\u00a0'}</p>
          : <p className="meditation-text">Close your eyes and let the voice guide you.</p>}
      </div>
      <PlayerBar paused={paused} progress={length ? t / length : undefined} time={length ? `${clock(t)} / ${clock(length)}` : undefined} />
    </div>
  )
}

/**
 * A quiet strip at the bottom, out of the way of the words and the mandala. The "tap to pause" hint
 * shows for the first few seconds only; when paused, the strip brightens and says how to continue.
 */
function PlayerBar({ paused, progress, time }: { paused: boolean; progress?: number; time?: string }) {
  const [hint, setHint] = useState(true)
  useEffect(() => { const id = setTimeout(() => setHint(false), 5000); return () => clearTimeout(id) }, [])
  return (
    <div className={`player-bar ${paused ? 'paused' : ''}`}>
      {progress !== undefined && <div className="listen-progress" aria-hidden="true"><span style={{ width: `${progress * 100}%` }} /></div>}
      <p className="small">
        {paused ? 'Paused. Tap to continue.' : hint ? 'Tap anywhere to pause.' : ''}
        {time && <span className="player-time">{time}</span>}
      </p>
    </div>
  )
}
