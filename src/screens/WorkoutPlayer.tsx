import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getItem } from '../content'
import type { Exercise, Workout } from '../content/types'
import { award } from '../lib/rpg'
import { useCountdown } from '../hooks/useCountdown'

interface Step { block: string; round: number; rounds: number; exercise?: Exercise; reps?: number; seconds?: number; rest?: boolean }

function flatten(w: Workout): Step[] {
  const steps: Step[] = []
  for (const b of w.blocks) {
    const rounds = b.rounds ?? 1
    for (let r = 1; r <= rounds; r++) {
      for (const it of b.items) {
        steps.push({ block: b.name, round: r, rounds, exercise: getItem<Exercise>(it.exercise_id), reps: it.reps, seconds: it.time_seconds })
        if (it.rest_seconds) steps.push({ block: b.name, round: r, rounds, rest: true, seconds: it.rest_seconds })
      }
    }
  }
  return steps
}

export default function WorkoutPlayer() {
  const { id = '' } = useParams()
  const w = getItem<Workout>(id)
  const steps = useMemo(() => (w?.type === 'workout' ? flatten(w) : []), [w])
  const [i, setI] = useState(-1)
  const [paused, setPaused] = useState(false)
  const step = steps[i]
  const next = () => setI(n => n + 1)
  const left = useCountdown(step?.seconds, i >= 0 && !paused && !!step, i, next)
  const finished = steps.length > 0 && i >= steps.length
  useEffect(() => { if (finished) award('workout') }, [finished])

  if (!w || w.type !== 'workout') return <p>Workout not found. <Link to="/exercise">Back</Link></p>

  if (i < 0) return (
    <article className="stack">
      <Link to="/exercise" className="back">← Exercise</Link>
      <h1>{w.title}</h1>
      {w.intention && <p className="intention">{w.intention}</p>}
      <p>{w.summary}</p>
      <p className="muted">{w.effort_guide}</p>
      <p className="safety">{w.safety_note}</p>
      <button className="btn wide" onClick={() => setI(0)}>Begin</button>
    </article>
  )

  if (i >= steps.length) {
    return (
      <article className="stack center">
        <h1>Well done.</h1>
        <p className="xp-earned exercise">+40 Exercise XP</p>
        <p>You gave your body some care today. Take a moment to notice how you feel.</p>
        <Link to="/" className="btn wide">Return home</Link>
      </article>
    )
  }

  return (
    <article className="stack center player">
      <p className="eyebrow">{step.block}{step.rounds > 1 ? ` · round ${step.round} of ${step.rounds}` : ''}</p>
      <h1>{step.rest ? 'Rest and breathe' : step.exercise?.title}</h1>
      {step.seconds !== undefined ? <p className="timer">{left}s</p> : <p className="timer">{step.reps} reps</p>}
      {!step.rest && step.exercise && (
        <ul className="cues">{step.exercise.form_cues.map(c => <li key={c}>{c}</li>)}</ul>
      )}
      {!step.rest && step.exercise && <p className="muted small">Easier: {getItem<Exercise>(step.exercise.easier)?.title ?? step.exercise.easier}</p>}
      <div className="row">
        {step.seconds !== undefined && <button className="btn ghost" onClick={() => setPaused(!paused)}>{paused ? 'Resume' : 'Pause'}</button>}
        <button className="btn" onClick={next}>{step.seconds !== undefined ? 'Skip' : 'Done'}</button>
      </div>
      <p className="muted small">Step {i + 1} of {steps.length}</p>
    </article>
  )
}
