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
import { badges, characterLevel, inWeek, questProgress, questsFor, STAT_ORDER, STATS, weekStart, weeklyGoalsFor, weeklyProgress } from '../lib/rpg'
import StatBar from '../components/StatBar'

export default function Home() {
  const { events, stats } = useXp()
  const character = characterLevel({ nutrition: stats.nutrition.level, exercise: stats.exercise.level, wisdom: stats.wisdom.level })
  const date = today()
  const todays = events.filter(e => e.date === date)
  const quests = questsFor(date)
  const done = quests.filter(q => questProgress(q, todays) >= q.count).length
  const earned = badges(events)
  const start = weekStart(date)
  const weekEvents = events.filter(e => inWeek(e.date, start))
  const goals = weeklyGoalsFor(start)
  const weekDone = goals.filter(g => weeklyProgress(g, weekEvents) >= g.count).length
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

      <section className="card">
        <div className="row spread">
          <h2>This week</h2>
          <span className="muted small">{weekDone} of 3</span>
        </div>
        <ul className="quests">
          {goals.map(g => {
            const p = weeklyProgress(g, weekEvents)
            const complete = p >= g.count
            return (
              <li key={g.id} className={`quest ${g.stat} ${complete ? 'complete' : ''}`}>
                <Link to={g.to}>
                  <span className="rune" aria-hidden="true">{STATS[g.stat].letter}</span>
                  <span className="quest-text">
                    {g.text}
                    <span className="week-bar" aria-hidden="true"><span style={{ width: `${(p / g.count) * 100}%` }} /></span>
                  </span>
                  <span className="quest-count">{complete ? '✓' : `${p}/${g.count}`}</span>
                </Link>
              </li>
            )
          })}
        </ul>
        <p className="muted small">
          {weekDone === 3 ? 'A N.E.W. week. Every part of you was cared for.' : 'Each goal adds +60 XP. Goals change on Monday, and everything you did still counts toward your levels.'}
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
