import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { db, type Setting } from '../db'
import { useLive } from '../hooks/useLive'
import { checkBackup, makeBackup, restoreBackup, saveBackupFile, summarize, type Backup } from '../lib/backup'

const fmt = (iso: string) => new Date(iso).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })

/** Back up and restore. Everything lives on this device; a backup file is how it moves or survives. */
export default function YourData() {
  const last = useLive<Setting | undefined>(() => db.settings.get('lastBackup'), [], undefined)
  const [note, setNote] = useState<string>()
  const [pending, setPending] = useState<Backup>()
  const [problem, setProblem] = useState<string>()
  const fileRef = useRef<HTMLInputElement>(null)

  const backup = async () => {
    const b = await makeBackup()
    const how = await saveBackupFile(b)
    if (how === 'cancelled') return
    await db.settings.put({ key: 'lastBackup', value: b.exportedAt })
    setNote('Backup saved. Keep the file somewhere safe, like your cloud drive or email.')
  }

  const pick = async (f: File | undefined) => {
    setProblem(undefined); setNote(undefined); setPending(undefined)
    if (!f) return
    let parsed: unknown
    try { parsed = JSON.parse(await f.text()) } catch { setProblem("This file couldn't be read. Is it a Self-Care Cortex backup?"); return }
    const problems = checkBackup(parsed)
    if (problems.length) { setProblem(problems[0]); return }
    setPending(parsed as Backup)
  }

  const restore = async () => {
    if (!pending) return
    try {
      await restoreBackup(pending)
      setNote(`Restored from your backup of ${fmt(pending.exportedAt)}. Welcome back.`)
    } catch {
      setProblem('Something went wrong, so nothing was changed. Your current data is safe.')
    }
    setPending(undefined)
    if (fileRef.current) fileRef.current.value = ''
  }

  const s = pending && summarize(pending)
  return (
    <article className="stack">
      <Link to="/" className="back">← Home</Link>
      <h1>Your data</h1>
      <p>Everything you do here stays on this device. There's no account, and nothing is sent anywhere.</p>
      <p className="muted small">That keeps it private, but it also means clearing your browser or changing phones would lose it. A backup keeps it safe.</p>

      <section className="card stack-sm">
        <h2>Back up</h2>
        <p className="small">Saves your levels, XP, journal, favorites, meal plan, lists and settings into one file.</p>
        <p className="muted small">{last?.value ? `Last backup: ${fmt(String(last.value))}` : 'No backup yet.'}</p>
        <button className="btn wide" onClick={backup}>Save a backup</button>
        <p className="muted small">The file includes your journal as plain text, so keep it somewhere private.</p>
      </section>

      <section className="card stack-sm">
        <h2>Restore</h2>
        <p className="small">Moving to a new phone or browser? Open your backup file here.</p>
        <input ref={fileRef} type="file" accept="application/json,.json" aria-label="Choose a backup file" onChange={e => pick(e.target.files?.[0])} />
        {pending && s && (
          <div className="confirm" role="alertdialog" aria-label="Confirm restore">
            <p className="small">
              Backup from <strong>{fmt(pending.exportedAt)}</strong>: {s.xp} completed {s.xp === 1 ? 'activity' : 'activities'}, {s.journal} journal {s.journal === 1 ? 'entry' : 'entries'},
              {' '}{s.favorites} favorites and {s.plan} planned meals.
            </p>
            <p className="small">Restoring replaces what's on this device now with this backup.</p>
            <div className="recipe-actions">
              <button className="btn" onClick={restore}>Restore</button>
              <button className="btn ghost" onClick={() => { setPending(undefined); if (fileRef.current) fileRef.current.value = '' }}>Cancel</button>
            </div>
          </div>
        )}
      </section>
      {note && <p className="intention" role="status">{note}</p>}
      {problem && <p className="small problem" role="alert">{problem}</p>}
    </article>
  )
}
