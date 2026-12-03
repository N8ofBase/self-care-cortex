import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../db'
import { checkBackup, makeBackup, restoreBackup, summarize, type Backup } from './backup'

beforeEach(async () => { await Promise.all(db.tables.map(t => t.clear())) })

describe('backup and restore', () => {
  it('round-trips everything on the device', async () => {
    await db.journal.add({ date: '2026-12-03', prompt: 'p', text: 'grateful today', createdAt: 1 })
    await db.xp.add({ date: '2026-12-03', stat: 'wisdom', action: 'meditate', xp: 25, at: 1 })
    await db.favorites.put({ id: 'rec-red-lentil-dal', addedAt: 1 })
    await db.plan.add({ recipeId: 'rec-shakshuka', day: 'tue', addedAt: 1 })
    await db.settings.put({ key: 'avatar', value: 'capybara' })
    const b = JSON.parse(JSON.stringify(await makeBackup())) as Backup
    expect(checkBackup(b)).toEqual([])
    expect(summarize(b)).toMatchObject({ xp: 1, journal: 1, favorites: 1, plan: 1 })

    await Promise.all(db.tables.map(t => t.clear()))
    await db.pantry.add({ name: 'leftover', addedAt: 1 }) // anything on the device is replaced
    await restoreBackup(b)
    expect((await db.journal.toArray())[0].text).toBe('grateful today')
    expect(await db.xp.count()).toBe(1)
    expect((await db.settings.get('avatar'))?.value).toBe('capybara')
    expect(await db.pantry.count()).toBe(0)
  })

  it('turns away files that are not backups, before touching anything', () => {
    expect(checkBackup(null)).toHaveLength(1)
    expect(checkBackup({ hello: 1 })[0]).toMatch(/isn't a Self-Care Cortex backup/)
    expect(checkBackup({ app: 'self-care-cortex', format: 99, tables: {} })[0]).toMatch(/newer version/)
    expect(checkBackup({ app: 'self-care-cortex', format: 1, tables: { xp: 'nope' } })[0]).toMatch(/damaged/)
  })
})
