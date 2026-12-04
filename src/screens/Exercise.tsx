import { useState } from 'react'
import { Link } from 'react-router-dom'
import { exercises, workouts } from '../content'
import { db, markDay, today, type DayLog } from '../db'
import { useLive } from '../hooks/useLive'
import { awardNewGlasses } from '../lib/rpg'
import StatHeader from '../components/StatHeader'

const WATER_GLASSES = 8

export default function Exercise() {
  const day = useLive<DayLog | undefined>(() => db.days.get(today()), [], undefined)
  const water = day?.water ?? 0
  const tapGlass = async (i: number) => {
    const next = i < water ? i : i + 1
    await markDay({ water: next })
    await awardNewGlasses(next)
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

      <WorkoutList />
      <ExerciseLibrary />
    </div>
  )
}

// Body-group filters shared by workouts and the exercise library (matched against tags).
const GROUPS = [
  { id: 'full-body', label: 'Full body' }, { id: 'upper-body', label: 'Upper body' }, { id: 'lower-body', label: 'Lower body' },
  { id: 'core', label: 'Core' }, { id: 'glutes', label: 'Glutes & hips' }, { id: 'cardio', label: 'Cardio' }, { id: 'mobility', label: 'Mobility' },
]
const matches = (tags: string[], group?: string) => !group || tags.includes(group)
  || (group === 'mobility' && tags.includes('stretch')) || (group === 'glutes' && tags.includes('hips'))

function GroupChips({ group, setGroup }: { group?: string; setGroup: (g?: string) => void }) {
  return (
    <div className="chips" aria-label="Filter by body area">
      <button className={`chip ${!group ? 'on' : ''}`} aria-pressed={!group} onClick={() => setGroup(undefined)}>All</button>
      {GROUPS.map(g => (
        <button key={g.id} className={`chip ${group === g.id ? 'on' : ''}`} aria-pressed={group === g.id} onClick={() => setGroup(group === g.id ? undefined : g.id)}>{g.label}</button>
      ))}
    </div>
  )
}

function WorkoutList() {
  const [group, setGroup] = useState<string>()
  const list = workouts.filter(w => matches(w.tags, group)).sort((a, b) => a.duration_minutes - b.duration_minutes)
  return (
    <>
      <h2 className="section-title">Workouts</h2>
      <GroupChips group={group} setGroup={setGroup} />
      {list.map(w => (
        <Link key={w.id} to={`/exercise/${w.id}`} className="card item-card">
          <h3>{w.title}</h3>
          <p>{w.summary}</p>
          <p className="muted small">{w.duration_minutes} min · {w.level === 'beginner' ? 'beginner' : 'a step up'} · +50 XP</p>
        </Link>
      ))}
      {list.length === 0 && <p className="muted">No workouts for that area yet.</p>}
    </>
  )
}

const LIBRARY_PREVIEW = 8

function ExerciseLibrary() {
  const [group, setGroup] = useState<string>()
  const [all, setAll] = useState(false)
  const list = exercises.filter(e => matches(e.tags, group))
  const shown = all || group ? list : list.slice(0, LIBRARY_PREVIEW)
  return (
    <>
      <h2 className="section-title">Exercise library</h2>
      <GroupChips group={group} setGroup={setGroup} />
      {shown.map(e => (
        <details key={e.id} className="card">
          <summary><strong>{e.title}</strong> <span className="muted small">{e.muscles.join(', ')}</span></summary>
          <ol>{e.how_to.map(s => <li key={s}>{s}</li>)}</ol>
          <p className="small"><strong>Form:</strong> {e.form_cues.join(' ')}</p>
          <p className="small"><strong>Easier:</strong> {e.easier}</p>
          <p className="small"><strong>Harder:</strong> {e.harder}</p>
        </details>
      ))}
      {!group && list.length > LIBRARY_PREVIEW && (
        <button className="link-btn small" onClick={() => setAll(!all)}>{all ? 'Show less' : `Show all ${list.length} exercises`}</button>
      )}
    </>
  )
}
