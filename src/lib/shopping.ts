import { db } from '../db'
import type { RecipeMatch } from './pantry'

/** Adds a recipe's missing ingredients to the shopping list, skipping items already on it. */
export async function addMissingToList(m: RecipeMatch) {
  const existing = await db.list.toArray()
  const have = new Set(existing.map(i => i.item.toLowerCase()))
  await db.list.bulkAdd(m.missing.filter(i => !have.has(i.item.toLowerCase()))
    .map(i => ({ ...i, fromRecipe: m.recipe.title, done: 0 as const })))
}
