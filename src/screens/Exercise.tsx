import { Link } from 'react-router-dom'
import { exercises, workouts } from '../content'
import { db, markDay, today, type DayLog } from '../db'
import { useLive } from '../hooks/useLive'
import { award } from '../lib/rpg'
import StatHeader from '../components/StatHeader'

const WATER_GLASSES = 8

export default function Exercise() {
  const day = useLive<DayLog | undefined>(() => db.days.get(today()), [], undefined)
  const water = day?.water ?? 0
  const tapGlass = async (i: number) => {
    const next = i < water ? i : i + 1
    await markDay({ water: next })
    if (next > water) await award('water')
  }
  return (
    <div className="stack">
      <StatHeader stat="exercise" line="Movement is a way of caring for the home you live in." />

      <section className="card">
        <h2>Water</h2>
        <div className="glasses" role="group" aria-label="Glasses of water today">
          {Array.from({ length: WATER_GLASSES }, (_, i) => (
            <button key={i} className={`glass ${i < water ? 'full' : ''}`} aria-label={`Glass ${i + 1}`} onClick={() => tapGlass(i)} />
          ))}
        </div>
        <p className="muted small">{water ? `${water} so far. Your body thanks you.` : 'Tap a glass when you drink one.'}</p>
      </section>

      <h2 className="section-title">Workouts</h2>
      {workouts.map(w => (
        <Link key={w.id} to={`/exercise/${w.id}`} className="card item-card">
          <h3>{w.title}</h3>
          <p>{w.summary}</p>
          <p className="muted small">{w.duration_minutes} min · {w.level} · +50 XP</p>
        </Link>
      ))}
      <p className="muted small">Custom workout builder coming next: pick your minutes, space and energy, and the guide builds the session.</p>

      <h2 className="section-title">Exercise library</h2>
      {exercises.map(e => (
        <details key={e.id} className="card">
          <summary><strong>{e.title}</strong> <span className="muted small">{e.muscles.join(', ')}</span></summary>
          <ol>{e.how_to.map(s => <li key={s}>{s}</li>)}</ol>
          <p className="small"><strong>Form:</strong> {e.form_cues.join(' ')}</p>
        </details>
      ))}
    </div>
  )
}
