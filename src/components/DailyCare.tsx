import { db, markDay, today, type DayLog } from '../db'
import { useLive } from '../hooks/useLive'
import { awardBrushing } from '../lib/rpg'

/** Morning and night toothbrushing check-ins, part of caring for the body you nourish. */
export default function DailyCare() {
  const day = useLive<DayLog | undefined>(() => db.days.get(today()), [], undefined)
  const am = !!day?.brushAm, pm = !!day?.brushPm
  const toggle = async (slot: 'brushAm' | 'brushPm') => {
    const next = { brushAm: am, brushPm: pm, [slot]: !(slot === 'brushAm' ? am : pm) }
    await markDay({ brushAm: next.brushAm ? 1 : 0, brushPm: next.brushPm ? 1 : 0 })
    await awardBrushing(Number(next.brushAm) + Number(next.brushPm))
  }
  return (
    <section className="card">
      <h2>Daily care</h2>
      <div className="care-row">
        <button className={`care ${am ? 'done' : ''}`} onClick={() => toggle('brushAm')} aria-pressed={am}>
          <span aria-hidden="true">🪥</span> Morning brush {am && '✓'}
        </button>
        <button className={`care ${pm ? 'done' : ''}`} onClick={() => toggle('brushPm')} aria-pressed={pm}>
          <span aria-hidden="true">🌙</span> Night brush {pm && '✓'}
        </button>
      </div>
      <p className="muted small">Two minutes, twice a day. A small kindness your future self will thank you for.</p>
    </section>
  )
}
