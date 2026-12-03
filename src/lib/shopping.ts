import type { Recipe, Section } from '../content/types'
import { db } from '../db'
import { haveIngredient, normalize, type RecipeMatch } from './pantry'

export interface ToBuy { item: string; amount: string; section: Section; fromRecipe: string }
export interface ListResult { added: number; atHome: number; alreadyListed: number }

/**
 * What to put on the shopping list for some recipes: everything not already at home or on the list,
 * each ingredient once even when two recipes need it.
 */
export function ingredientsToBuy(recipes: Recipe[], pantry: string[], listed: string[]): ToBuy[] & { result: ListResult } {
  const seen = new Set(listed.map(normalize))
  const alreadyListed = new Set<string>()
  const out: ToBuy[] = []
  let atHome = 0
  for (const r of recipes) for (const i of r.ingredients) {
    const key = normalize(i.item)
    if (haveIngredient(pantry, i.item)) { atHome++; continue }
    if (seen.has(key)) { if (listed.some(l => normalize(l) === key)) alreadyListed.add(key); continue }
    seen.add(key)
    out.push({ item: i.item, amount: i.amount, section: i.section, fromRecipe: r.title })
  }
  return Object.assign(out, { result: { added: out.length, atHome, alreadyListed: alreadyListed.size } })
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

/** A short, kind summary of what happened, for a toast or line under the button. */
export function describeListResult(r: ListResult): string {
  const parts = [r.added ? `Added ${r.added} ${r.added === 1 ? 'item' : 'items'} to your list.` : 'Nothing new to add.']
  if (r.atHome) parts.push(`${r.atHome} already at home.`)
  if (r.alreadyListed) parts.push(`${r.alreadyListed} already on your list.`)
  return parts.join(' ')
}
