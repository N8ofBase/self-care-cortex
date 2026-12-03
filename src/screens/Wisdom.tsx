import { useState } from 'react'
import { Link } from 'react-router-dom'
import { affirmationSets, meditations } from '../content'
import { db, today, type JournalEntry } from '../db'
import { useLive } from '../hooks/useLive'
import { JOURNAL_PROMPTS, pickForToday } from '../lib/daily'
import { award } from '../lib/rpg'
import StatHeader from '../components/StatHeader'

type View = 'meditate' | 'affirm' | 'journal'
const MOODS = ['peaceful', 'grateful', 'hopeful', 'tired', 'heavy', 'restless']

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
      {view === 'meditate' && meditations.map(m => (
        <Link key={m.id} to={`/wisdom/${m.id}`} className="card item-card">
          <h3>{m.title}</h3>
          <p>{m.summary}</p>
          <p className="muted small">{m.duration_minutes} min · {m.theme} · +30 XP</p>
        </Link>
      ))}
      {view === 'affirm' && <Affirm />}
      {view === 'journal' && <Journal />}
    </div>
  )
}

function Affirm() {
  const [spoken, setSpoken] = useState(false)
  return (
    <>
      {affirmationSets.map(s => (
        <section key={s.id} className="card">
          <h3>{s.title}</h3>
          <p className="muted small">Read each one slowly, aloud or silently.</p>
          <ul className="affirmations">{s.affirmations.map(a => <li key={a}>{a}</li>)}</ul>
        </section>
      ))}
      {spoken
        ? <p className="intention">Let these words keep you company today.</p>
        : <button className="btn wide" onClick={() => { award('affirm'); setSpoken(true) }}>I spoke these</button>}
    </>
  )
}

function Journal() {
  const prompt = pickForToday(JOURNAL_PROMPTS) ?? ''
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
          {MOODS.map(m => <button key={m} className={`chip ${mood === m ? 'on' : ''}`} onClick={() => setMood(mood === m ? undefined : m)}>{m}</button>)}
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
