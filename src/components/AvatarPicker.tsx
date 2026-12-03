import { db } from '../db'
import { AVATAR_GROUPS, AVATARS, groupOf } from '../lib/avatars'
import AvatarIcon from './AvatarIcon'

/** A grid of avatars to choose from; all are available. */
export default function AvatarPicker({ current, onClose }: { current: string; onClose: () => void }) {
  const choose = async (id: string) => { await db.settings.put({ key: 'avatar', value: id }); onClose() }
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <section className="sheet" role="dialog" aria-modal="true" aria-label="Choose your avatar" onClick={e => e.stopPropagation()}>
        <div className="row spread">
          <h2>Choose your avatar</h2>
          <button className="btn ghost small-btn" onClick={onClose}>Close</button>
        </div>
        {AVATAR_GROUPS.map(g => (
          <div key={g}>
            <h3 className="avatar-group">{g}</h3>
            <div className="avatar-grid">
              {AVATARS.filter(a => groupOf(a) === g).map(a => (
                <button key={a.id} className={`avatar-option ${a.id === current ? 'on' : ''}`} onClick={() => choose(a.id)} aria-label={a.name}>
                  <AvatarIcon avatar={a} className="avatar-icon" />
                  <span className="small">{a.name}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
