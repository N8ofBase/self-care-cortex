import { STATS, statTitle, type Stat } from '../lib/rpg'

export default function StatBar({ stat, level, into, need, compact }: { stat: Stat; level: number; into: number; need: number; compact?: boolean }) {
  const s = STATS[stat]
  return (
    <div className={`statbar ${stat} ${compact ? 'compact' : ''}`}>
      <div className="statbar-head">
        <span className="rune" aria-hidden="true">{s.letter}</span>
        <span className="statbar-name">{s.name}</span>
        <span className="statbar-level">Lv {level}</span>
      </div>
      <div className="meter" role="progressbar" aria-label={`${s.name} level ${level}`} aria-valuemin={0} aria-valuemax={need} aria-valuenow={into}>
        <div style={{ width: `${Math.round((into / need) * 100)}%` }} />
      </div>
      {!compact && <div className="statbar-foot"><span>{statTitle(stat, level)}</span><span>{into} / {need} XP</span></div>}
    </div>
  )
}
