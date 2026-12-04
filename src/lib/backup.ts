import { db } from '../db'

/**
 * Backup and restore for everything this app keeps on the device. A backup is one JSON file the
 * person saves wherever they like. Restoring replaces what is on this device with what is in the file.
 */
export const BACKUP_APP = 'self-care-cortex'
export const BACKUP_FORMAT = 1
export const TABLES = ['pantry', 'list', 'journal', 'days', 'settings', 'xp', 'favorites', 'plan', 'myRecipes'] as const
type Table = (typeof TABLES)[number]

export interface Backup {
  app: typeof BACKUP_APP
  format: number
  exportedAt: string
  tables: Partial<Record<Table, unknown[]>>
}

export async function makeBackup(now = new Date()): Promise<Backup> {
  const tables: Backup['tables'] = {}
  for (const t of TABLES) tables[t] = await db.table(t).toArray()
  return { app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: now.toISOString(), tables }
}

/** Checks a parsed file before anything is touched. Returns problems in plain words, or [] if it looks right. */
export function checkBackup(raw: unknown): string[] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return ["This file isn't a Self-Care Cortex backup."]
  const b = raw as Record<string, unknown>
  if (b.app !== BACKUP_APP) return ["This file isn't a Self-Care Cortex backup."]
  if (typeof b.format !== 'number' || b.format > BACKUP_FORMAT) return ['This backup was made by a newer version of the app. Update the app, then try again.']
  if (!b.tables || typeof b.tables !== 'object') return ['This backup looks damaged: it has no data in it.']
  const problems: string[] = []
  for (const [name, rows] of Object.entries(b.tables as Record<string, unknown>)) {
    if (!(TABLES as readonly string[]).includes(name)) continue // ignore anything we don't know
    if (!Array.isArray(rows) || rows.some(r => !r || typeof r !== 'object')) problems.push(`This backup looks damaged (${name}).`)
  }
  return problems
}

/** A short count of what a backup holds, for the confirm step. */
export function summarize(b: Backup) {
  const n = (t: Table) => b.tables[t]?.length ?? 0
  return { xp: n('xp'), journal: n('journal'), favorites: n('favorites'), plan: n('plan'), days: n('days') }
}

/** Replaces everything on this device with the backup, all at once (nothing changes if it fails). */
export async function restoreBackup(b: Backup) {
  const tables = TABLES.map(t => db.table(t))
  await db.transaction('rw', tables, async () => {
    for (const t of TABLES) {
      await db.table(t).clear()
      const rows = b.tables[t]
      if (rows?.length) await db.table(t).bulkPut(rows)
    }
  })
}

export const backupFileName = (now = new Date()) => `self-care-cortex-backup-${now.toLocaleDateString('en-CA')}.json`

/** Hands the file to the person: the share sheet on phones that support files, otherwise a download. */
export async function saveBackupFile(b: Backup) {
  const name = backupFileName(new Date(b.exportedAt))
  const file = new File([JSON.stringify(b)], name, { type: 'application/json' })
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Self-Care Cortex backup' }); return 'shared' as const }
    catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled' as const }
  }
  const url = URL.createObjectURL(file)
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return 'downloaded' as const
}
