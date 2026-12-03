import { useState } from 'react'
import { Link } from 'react-router-dom'
import { affirmationSets } from '../content'
import { db, today, type DayLog, type Setting } from '../db'
import { nudgesFor } from '../lib/reminders'
import { useLive } from '../hooks/useLive'
import { avatarById, DEFAULT_AVATAR } from '../lib/avatars'
import AvatarPicker from '../components/AvatarPicker'
import AvatarIcon from '../components/AvatarIcon'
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
  const avatarSetting = useLive<Setting | undefined>(() => db.settings.get('avatar'), [], undefined)
  const avatar = avatarById((avatarSetting?.value as string | undefined) ?? DEFAULT_AVATAR)
  const [picking, setPicking] = useState(false)
  const day = useLive<DayLog | undefined>(() => db.days.get(today()), [], undefined)
  const nudges = nudgesFor(day)
  const affirmation = pickForToday(affirmationSets.flatMap(s => s.affirmations))

  return (
    <div className="stack">
      <section className="card character">
        <div className="character-top">
          <button className="avatar" onClick={() => setPicking(true)} aria-label={`Avatar: ${avatar.name}. Tap to change`}>
            <AvatarIcon avatar={avatar} />
            <span className="avatar-edit" aria-hidden="true">✎</span>
          </button>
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

      {nudges.length > 0 && (
        <section className="nudges" aria-label="Gentle reminders">
          {nudges.map(n => <Link key={n.id} to={n.to} className="nudge">{n.text}</Link>)}
        </section>
      )}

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
                  <span className="quest-count">{complete ? '✓' : q.count > 1 ? `${p}/${q.count}` : '+20'}</span>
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
      {picking && <AvatarPicker current={avatar.id} onClose={() => setPicking(false)} />}
    </div>
  )
}
