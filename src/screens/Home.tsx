import { Link } from 'react-router-dom'
import logo from '../assets/logo.png'
import { affirmationSets } from '../content'
import { today } from '../db'
import { useXp } from '../hooks/useXp'
import { pickForToday } from '../lib/daily'
import { badges, characterLevel, questProgress, questsFor, STAT_ORDER, STATS } from '../lib/rpg'
import StatBar from '../components/StatBar'

export default function Home() {
  const { events, stats } = useXp()
  const character = characterLevel({ nutrition: stats.nutrition.level, exercise: stats.exercise.level, wisdom: stats.wisdom.level })
  const date = today()
  const todays = events.filter(e => e.date === date)
  const quests = questsFor(date)
  const done = quests.filter(q => questProgress(q, todays) >= q.count).length
  const earned = badges(events)
  const affirmation = pickForToday(affirmationSets.flatMap(s => s.affirmations))

  return (
    <div className="stack">
      <section className="card character">
        <div className="character-top">
          <img src={logo} alt="" width={64} height={64} className="avatar" />
          <div>
            <p className="eyebrow">Level {character.level}</p>
            <h1>{character.title}</h1>
            <p className="muted small">Becoming a N.E.W. person</p>
          </div>
        </div>
        <div className="stack-sm">
          {STAT_ORDER.map(s => <Link key={s} to={`/${s}`}><StatBar stat={s} {...stats[s]} /></Link>)}
        </div>
      </section>

      <section className="card">
        <div className="row spread">
          <h2>Today's quests</h2>
          <span className="muted small">{done} of 3</span>
        </div>
        <ul className="quests">
          {quests.map(q => {
            const p = questProgress(q, todays)
            const complete = p >= q.count
            return (
              <li key={q.id} className={`quest ${q.stat} ${complete ? 'complete' : ''}`}>
                <Link to={q.to}>
                  <span className="rune" aria-hidden="true">{STATS[q.stat].letter}</span>
                  <span className="quest-text">{q.text}</span>
                  <span className="quest-count">{complete ? '✓' : q.count > 1 ? `${p}/${q.count}` : '+15'}</span>
                </Link>
              </li>
            )
          })}
        </ul>
        <p className="muted small">
          {done === 3 ? 'All three today. A truly N.E.W. day.' : 'Quests refresh each morning. Unfinished ones simply rest; nothing is lost.'}
        </p>
      </section>

      {affirmation && (
        <section className="card quiet">
          <p className="eyebrow wisdom-ink">Today's word</p>
          <p className="affirmation">{affirmation}</p>
        </section>
      )}

      <section className="card">
        <h2>Milestones</h2>
        <div className="badges">
          {earned.map(b => (
            <div key={b.id} className={`badge ${b.earned ? 'earned' : ''}`} title={b.hint}>
              <span aria-hidden="true">{b.earned ? '★' : '☆'}</span>
              <strong>{b.name}</strong>
              <span className="muted small">{b.hint}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
