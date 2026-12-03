import { useXp } from '../hooks/useXp'
import type { Stat } from '../lib/rpg'
import StatBar from './StatBar'

/** The stat's progress, shown at the top of its own section. */
export default function StatHeader({ stat, line }: { stat: Stat; line: string }) {
  const { stats } = useXp()
  return (
    <section className={`stat-header ${stat}`}>
      <StatBar stat={stat} {...stats[stat]} />
      <p className="muted small">{line}</p>
    </section>
  )
}
