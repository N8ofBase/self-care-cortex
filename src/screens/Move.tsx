import { Link } from 'react-router-dom'
import { exercises, workouts } from '../content'

export default function Move() {
  return (
    <div className="stack">
      <section className="hero">
        <p className="eyebrow">Move</p>
        <p className="affirmation">Movement is a way of caring for the home you live in.</p>
      </section>
      <h2 className="section-title">Workouts</h2>
      {workouts.map(w => (
        <Link key={w.id} to={`/move/${w.id}`} className="card recipe-card">
          <h3>{w.title}</h3>
          <p>{w.summary}</p>
          <p className="muted">{w.duration_minutes} min · {w.level} · {w.equipment.join(', ')}</p>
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
