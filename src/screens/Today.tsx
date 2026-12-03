import { Link } from 'react-router-dom'
import { affirmationSets, tips } from '../content'
import { db, markDay, today, type DayLog } from '../db'
import { useLive } from '../hooks/useLive'
import { pickForToday } from '../lib/daily'

const WATER_GLASSES = 8

export default function Today() {
  const day = useLive<DayLog | undefined>(() => db.days.get(today()), [], undefined)
  const week = useLive<DayLog[]>(() => {
    const since = new Date(Date.now() - 6 * 864e5).toLocaleDateString('en-CA')
    return db.days.where('date').aboveOrEqual(since).toArray()
  }, [], [])
  const showedUp = week.filter(d => d.water || d.moved || d.stilled || d.ate).length
  const affirmations = affirmationSets.flatMap(s => s.affirmations)
  const affirmation = pickForToday(affirmations)
  const tip = pickForToday(tips, 3)
  const water = day?.water ?? 0

  return (
    <div className="stack">
      <section className="hero">
        <p className="eyebrow">Today</p>
        {affirmation && <p className="affirmation">{affirmation}</p>}
      </section>

      <section className="card">
        <h2>One small thing</h2>
        <div className="three">
          <Link to="/eat" className={`pill ${day?.ate ? 'done' : ''}`}>Eat</Link>
          <Link to="/move" className={`pill ${day?.moved ? 'done' : ''}`}>Move</Link>
          <Link to="/still" className={`pill ${day?.stilled ? 'done' : ''}`}>Be still</Link>
        </div>
        <p className="muted">
          {showedUp > 0
            ? `You showed up ${showedUp} ${showedUp === 1 ? 'day' : 'days'} this week. Every one counts.`
            : 'Welcome. Any small step today is a good beginning.'}
        </p>
      </section>

      <section className="card">
        <h2>Water</h2>
        <div className="glasses" role="group" aria-label="Glasses of water today">
          {Array.from({ length: WATER_GLASSES }, (_, i) => (
            <button
              key={i}
              className={`glass ${i < water ? 'full' : ''}`}
              aria-label={`Glass ${i + 1}`}
              onClick={() => markDay({ water: i < water ? i : i + 1 })}
            />
          ))}
        </div>
        <p className="muted">{water ? `${water} so far. Your body thanks you.` : 'Tap a glass when you drink one.'}</p>
      </section>

      {tip && (
        <section className="card">
          <p className="eyebrow">{tip.category}</p>
          <h2>{tip.title}</h2>
          <p>{tip.idea}</p>
          <p className="muted">{tip.why}</p>
          <p><strong>Try this:</strong> {tip.try_this}</p>
        </section>
      )}
    </div>
  )
}
