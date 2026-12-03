import { useState } from 'react'
import { db, markDay, today, type JournalEntry } from '../db'
import { useLive } from '../hooks/useLive'
import { JOURNAL_PROMPTS, pickForToday } from '../lib/daily'

const MOODS = ['peaceful', 'grateful', 'hopeful', 'tired', 'heavy', 'restless']

export default function Journal() {
  const prompt = pickForToday(JOURNAL_PROMPTS) ?? ''
  const [text, setText] = useState('')
  const [mood, setMood] = useState<string>()
  const entries = useLive<JournalEntry[]>(() => db.journal.orderBy('createdAt').reverse().limit(30).toArray(), [], [])

  const save = async () => {
    if (!text.trim()) return
    await db.journal.add({ date: today(), prompt, text: text.trim(), mood, createdAt: Date.now() })
    await markDay({ stilled: 1 })
    setText(''); setMood(undefined)
  }

  return (
    <div className="stack">
      <section className="card">
        <p className="eyebrow">Today's prompt</p>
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
    </div>
  )
}
