import { db } from '../db'
import { AVATARS } from '../lib/avatars'

/** A grid of avatars; locked ones show the level that opens them. */
export default function AvatarPicker({ current, level, onClose }: { current: string; level: number; onClose: () => void }) {
  const choose = async (id: string) => { await db.settings.put({ key: 'avatar', value: id }); onClose() }
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <section className="sheet" role="dialog" aria-modal="true" aria-label="Choose your avatar" onClick={e => e.stopPropagation()}>
        <div className="row spread">
          <h2>Choose your avatar</h2>
          <button className="btn ghost small-btn" onClick={onClose}>Close</button>
        </div>
        <div className="avatar-grid">
          {AVATARS.map(a => {
            const locked = level < a.unlockLevel
            return (
              <button key={a.id} className={`avatar-option ${a.id === current ? 'on' : ''}`} disabled={locked}
                onClick={() => choose(a.id)} aria-label={locked ? `${a.name}, unlocks at level ${a.unlockLevel}` : a.name}>
                <span className="avatar-icon" aria-hidden="true">{a.icon}</span>
                <span className="small">{locked ? `Lv ${a.unlockLevel}` : a.name}</span>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
