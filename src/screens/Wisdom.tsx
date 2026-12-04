import { GUIDED_VOICE } from '../content/voices'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { affirmationSets, meditations } from '../content'
import { db, today, type JournalEntry } from '../db'
import { useLive } from '../hooks/useLive'
import { JOURNAL_PROMPTS, pickForToday, shuffleForToday } from '../lib/daily'
import { MOODS } from '../lib/moods'
import { MEDITATION_AUDIO } from '../content/media'
import { award } from '../lib/rpg'
import StatHeader from '../components/StatHeader'

type View = 'meditate' | 'affirm' | 'journal'
const JOURNAL_MOODS = ['peaceful', 'grateful', 'hopeful', 'tired', 'heavy', 'restless']

export default function Wisdom() {
  const [view, setView] = useState<View>('meditate')
  return (
    <div className="stack">
      <StatHeader stat="wisdom" line="There is a quiet place within you, and it is always open." />
      <div className="segmented" role="tablist">
        {(['meditate', 'affirm', 'journal'] as View[]).map(v => (
          <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}>
            {v === 'meditate' ? 'Meditate' : v === 'affirm' ? 'Affirm' : 'Journal'}
          </button>
        ))}
      </div>
      {view === 'meditate' && <Meditate />}
      {view === 'affirm' && <Affirm />}
      {view === 'journal' && <Journal />}
    </div>
  )
}

const QUICK = 5
const sortedMeditations = [...meditations].sort((a, b) => a.duration_minutes - b.duration_minutes)
const moodsPresent = MOODS.filter(x => meditations.some(m => m.theme === x.id))

function Meditate() {
  // Opens on the recorded meditations only; the chips open up the full library.
  const [filter, setFilter] = useState<string>('recorded')
  const shown = sortedMeditations.filter(m =>
    filter === 'all' || (filter === 'recorded' ? !!MEDITATION_AUDIO[m.id]
      : filter === 'quick' ? m.duration_minutes <= QUICK : m.theme === filter))
  const chip = (id: string, label: string) => (
    <button key={id} className={`chip ${filter === id ? 'on' : ''}`} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>
  )
  return (
    <>
      <div className="chips" aria-label="Filter meditations">
        {chip('recorded', 'Recorded')}
        {chip('all', 'All')}
        {chip('quick', `Quick (≤${QUICK} min)`)}
        {moodsPresent.map(x => chip(x.id, x.label))}
      </div>
      {shown.map(m => (
        <Link key={m.id} to={`/wisdom/${m.id}`} className="card item-card">
          <h3>{m.title}</h3>
          <p>{m.summary}</p>
          <p className="muted small">{MEDITATION_AUDIO[m.id] ? '🎧 Recorded · ' : GUIDED_VOICE[m.id] ? '🗣 Guided voice · Tones · ' : '🎵 Tones only · Read along · '}{m.duration_minutes} min · {MOODS.find(x => x.id === m.theme)?.label ?? m.theme} · +25 XP</p>
        </Link>
      ))}
    </>
  )
}

function Affirm() {
  const [spoken, setSpoken] = useState(false)
  const [n, setN] = useState(0)
  // A random set each day; "another" walks through today's shuffled order before repeating.
  const order = useMemo(() => shuffleForToday(affirmationSets), [])
  const s = order[n % order.length]
  if (!s) return null
  return (
    <>
      <section className="card">
        <p className="eyebrow wisdom-ink">{n === 0 ? "Today's set" : 'Another set'}</p>
        <h3>{s.title}</h3>
        <p className="muted small">Read each one slowly, aloud or silently.</p>
        <ul className="affirmations">{s.affirmations.map(a => <li key={a}>{a}</li>)}</ul>
        <button className="btn ghost wide" onClick={() => setN(n + 1)}>↻ Show another set</button>
      </section>
      {spoken
        ? <p className="intention">Let these words keep you company today.</p>
        : <button className="btn wide" onClick={() => { award('affirm'); setSpoken(true) }}>I spoke these</button>}
    </>
  )
}

function Journal() {
  const prompt = pickForToday(JOURNAL_PROMPTS, 7) ?? ''
  const [text, setText] = useState('')
  const [mood, setMood] = useState<string>()
  const entries = useLive<JournalEntry[]>(() => db.journal.orderBy('createdAt').reverse().limit(30).toArray(), [], [])
  const save = async () => {
    if (!text.trim()) return
    await db.journal.add({ date: today(), prompt, text: text.trim(), mood, createdAt: Date.now() })
    await award('journal')
    setText(''); setMood(undefined)
  }
  return (
    <>
      <section className="card">
        <p className="eyebrow wisdom-ink">Today's prompt</p>
        <h2>{prompt}</h2>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={6} placeholder="Write freely. This stays on your device." aria-label="Journal entry" />
        <div className="chips">
          {JOURNAL_MOODS.map(m => <button key={m} className={`chip ${mood === m ? 'on' : ''}`} onClick={() => setMood(mood === m ? undefined : m)}>{m}</button>)}
        </div>
        <button className="btn wide" onClick={save} disabled={!text.trim()}>Save entry</button>
      </section>
      {entries.map(e => (
        <article key={e.id} className="card">
          <p className="muted small">{e.date}{e.mood ? ` · ${e.mood}` : ''}</p>
          <p className="small muted">{e.prompt}</p>
          <p className="journal-text">{e.text}</p>
        </article>
      ))}
    </>
  )
}
