import type { Recipe, Section } from '../content/types'
import { db, type ListItem } from '../db'
import { parseIngredientLine } from './myRecipes'
import { haveIngredient, normalize, type RecipeMatch } from './pantry'

export interface ToBuy { item: string; amount: string; section: Section; fromRecipe: string }
export interface ListResult { added: number; atHome: number; alreadyListed: number; atHomeItems?: string[] }

/**
 * What to put on the shopping list for some recipes: everything not already at home or on the list,
 * each ingredient once even when two recipes need it.
 */
export function ingredientsToBuy(recipes: Recipe[], pantry: string[], listed: string[]): ToBuy[] & { result: ListResult } {
  const seen = new Set(listed.map(normalize))
  const alreadyListed = new Set<string>()
  const out: ToBuy[] = []
  const atHomeItems: string[] = []
  for (const r of recipes) for (const i of r.ingredients) {
    const key = normalize(i.item)
    if (haveIngredient(pantry, i.item)) { if (!atHomeItems.some(a => normalize(a) === key)) atHomeItems.push(i.item); continue }
    if (seen.has(key)) { if (listed.some(l => normalize(l) === key)) alreadyListed.add(key); continue }
    seen.add(key)
    out.push({ item: i.item, amount: i.amount, section: i.section, fromRecipe: r.title })
  }
  return Object.assign(out, { result: { added: out.length, atHome: atHomeItems.length, alreadyListed: alreadyListed.size, atHomeItems } })
}

/** Adds recipes' ingredients to the shopping list, skipping what is at home or already listed. */
export async function addRecipesToList(recipes: Recipe[]): Promise<ListResult> {
  const [pantry, list] = await Promise.all([db.pantry.toArray(), db.list.toArray()])
  const buy = ingredientsToBuy(recipes, pantry.map(p => p.name), list.filter(i => !i.done).map(i => i.item))
  await db.list.bulkAdd(buy.map(b => ({ ...b, done: 0 as const })))
  return buy.result
}

/** Adds a recipe's missing ingredients (from a pantry match) to the shopping list, skipping items already on it. */
export async function addMissingToList(m: RecipeMatch) {
  return addRecipesToList([m.recipe])
}

/** A short, kind summary of what happened, for a toast or line under the button. Names what the kitchen already has. */
export function describeListResult(r: ListResult): string {
  const parts = [r.added ? `Added ${r.added} ${r.added === 1 ? 'item' : 'items'} to your list.` : 'Nothing new to add.']
  if (r.atHome) {
    const names = r.atHomeItems ?? []
    const shown = names.slice(0, 5).join(', ') + (names.length > 5 ? ` and ${names.length - 5} more` : '')
    parts.push(names.length ? `Skipped what's in your kitchen: ${shown}.` : `${r.atHome} already in your kitchen.`)
  }
  if (r.alreadyListed) parts.push(`${r.alreadyListed} already on your list.`)
  return parts.join(' ')
}

// ---------- items people add by hand ----------

/** "2 avocados" → { item: "avocados", amount: "2", section: "produce" }. An item with no amount keeps it empty. */
export function parseListEntry(raw: string): Omit<ToBuy, 'fromRecipe'> | undefined {
  const parsed = parseIngredientLine(raw)
  if (!parsed) return undefined
  const amount = parsed.amount === 'to taste' ? '' : parsed.amount
  return { item: parsed.item, amount, section: parsed.section }
}

/** True when an item with this name is already on the list and not yet checked off. */
export function isListed(item: string, list: Pick<ListItem, 'item' | 'done'>[]): boolean {
  const key = normalize(item)
  return list.some(l => !l.done && normalize(l.item) === key)
}

/** Adds one hand-typed item. Returns the new id, or undefined when it is empty or already on the list. */
export async function addListEntry(raw: string): Promise<{ id?: number; item?: string; duplicate?: boolean; inKitchen?: boolean }> {
  const entry = parseListEntry(raw)
  if (!entry) return {}
  if (isListed(entry.item, await db.list.toArray())) return { item: entry.item, duplicate: true }
  const id = await db.list.add({ ...entry, done: 0 })
  // Typed by hand means they want it, so it is added either way; we just mention the kitchen has some.
  const inKitchen = haveIngredient((await db.pantry.toArray()).map(p => p.name), entry.item)
  return { id, item: entry.item, inKitchen }
}

/** Saves changes to one list item. An empty name is ignored so an item is never blanked by accident. */
export async function updateListItem(id: number, patch: { item?: string; amount?: string; section?: Section }) {
  const clean: Partial<ListItem> = {}
  if (patch.item !== undefined && patch.item.trim()) clean.item = patch.item.trim()
  if (patch.amount !== undefined) clean.amount = patch.amount.trim()
  if (patch.section !== undefined) clean.section = patch.section
  if (Object.keys(clean).length) await db.list.update(id, clean)
}

/** Removes one item and hands it back, so the screen can offer Undo. */
export async function removeListItem(id: number): Promise<ListItem | undefined> {
  const item = await db.list.get(id)
  if (item) await db.list.delete(id)
  return item
}

/** Puts a removed item back, in its old place. */
export const restoreListItem = (item: ListItem) => db.list.put(item)
