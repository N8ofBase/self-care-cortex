import { Link } from 'react-router-dom'
import { affirmationSets, meditations } from '../content'

export default function BeStill() {
  return (
    <div className="stack">
      <section className="hero">
        <p className="eyebrow">Be Still</p>
        <p className="affirmation">There is a quiet place within you, and it is always open.</p>
      </section>
      <h2 className="section-title">Meditations</h2>
      {meditations.map(m => (
        <Link key={m.id} to={`/still/${m.id}`} className="card recipe-card">
          <h3>{m.title}</h3>
          <p>{m.summary}</p>
          <p className="muted">{m.duration_minutes} min · {m.theme}</p>
        </Link>
      ))}
      <h2 className="section-title">Affirmations</h2>
      {affirmationSets.map(s => (
        <section key={s.id} className="card">
          <h3>{s.title}</h3>
          <ul className="affirmations">{s.affirmations.map(a => <li key={a}>{a}</li>)}</ul>
        </section>
      ))}
    </div>
  )
}
