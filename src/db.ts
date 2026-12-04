import Dexie, { type EntityTable } from 'dexie'
import type { Recipe, Section } from './content/types'

// All personal data lives on the device (IndexedDB). Nothing is sent to a server in v1.
export interface PantryItem { id?: number; name: string; addedAt: number }
export interface ListItem { id?: number; item: string; amount: string; section: Section; fromRecipe?: string; done: 0 | 1 }
export interface JournalEntry { id?: number; date: string; prompt: string; text: string; mood?: string; createdAt: number }
export interface DayLog { date: string; water: number; moved: 0 | 1; stilled: 0 | 1; ate: 0 | 1; brushAm?: 0 | 1; brushPm?: 0 | 1 }
export interface XpEvent { id?: number; date: string; stat: 'nutrition' | 'exercise' | 'wisdom'; action: string; xp: number; at: number }
export interface Favorite { id: string; addedAt: number }
/** A recipe someone plans to make. `day` is optional: 'mon'..'sun', or empty for any day. */
export interface PlanItem { id?: number; recipeId: string; day?: string; addedAt: number }
export interface Setting { key: string; value: unknown }
/** A recipe someone wrote or imported. Same shape as a library recipe, plus where it came from. */
export interface MyRecipe extends Recipe { mine: true; addedAt: number; source_url?: string; image_url?: string }

export const db = new Dexie('self-care-cortex') as Dexie & {
  pantry: EntityTable<PantryItem, 'id'>
  list: EntityTable<ListItem, 'id'>
  journal: EntityTable<JournalEntry, 'id'>
  days: EntityTable<DayLog, 'date'>
  settings: EntityTable<Setting, 'key'>
  xp: EntityTable<XpEvent, 'id'>
  favorites: EntityTable<Favorite, 'id'>
  plan: EntityTable<PlanItem, 'id'>
  myRecipes: EntityTable<MyRecipe, 'id'>
}

db.version(1).stores({
  pantry: '++id, &name',
  list: '++id, section, done',
  journal: '++id, date, createdAt',
  days: 'date',
  settings: 'key',
})

// v2 (RPG experiment): an append-only log of XP events. Stats are sums of this log.
db.version(2).stores({ xp: '++id, date, stat, action' })
// v3: favorite recipes (keyed by content id)
db.version(3).stores({ favorites: 'id' })
// v4: the meal plan
db.version(4).stores({ plan: '++id, recipeId, addedAt' })
// v5: recipes people create or import from a link
db.version(5).stores({ myRecipes: 'id, addedAt' })

export const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local time

export async function markDay(patch: Partial<Omit<DayLog, 'date'>>) {
  const date = today()
  const cur = (await db.days.get(date)) ?? { date, water: 0, moved: 0, stilled: 0, ate: 0 }
  await db.days.put({ ...cur, ...patch })
}
