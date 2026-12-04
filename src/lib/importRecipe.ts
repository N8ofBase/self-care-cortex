import { RECIPE_IMPORT_URL } from '../config'
import type { RecipeDraft } from './myRecipes'

export const canImport = () => !!RECIPE_IMPORT_URL

/** What the import service sends back for a recipe page (see backend/recipe-import/parse.mjs). */
interface Imported {
  title?: string; summary?: string; meal?: string; servings?: number; prep_minutes?: number; cook_minutes?: number
  ingredients?: string[]; steps?: string[]; image_url?: string; source_url?: string
}

/** Looks up a recipe page and returns the parts of a draft it found. Throws a kind, readable message. */
export async function importRecipe(url: string): Promise<Partial<RecipeDraft>> {
  let u: URL
  try { u = new URL(url.trim()) } catch { throw new Error('That doesn’t look like a web address. Try copying the link again.') }
  if (!/^https?:$/.test(u.protocol)) throw new Error('Only web links (http or https) can be imported.')
  if (!navigator.onLine) throw new Error('Importing needs a connection. You can paste the recipe text instead.')
  const res = await fetch(RECIPE_IMPORT_URL, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: u.href }),
    signal: AbortSignal.timeout(15000),
  }).catch(() => { throw new Error('The import service didn’t answer. Try again in a moment, or paste the recipe text.') })
  const data = (await res.json().catch(() => ({}))) as Imported & { error?: string }
  if (!res.ok || data.error) throw new Error(data.error || 'That page couldn’t be read. You can paste the recipe text instead.')
  const d: Partial<RecipeDraft> = { source_url: data.source_url || u.href }
  if (data.title) d.title = data.title
  if (data.summary) d.summary = data.summary
  if (data.meal) d.meal = data.meal
  if (data.servings) d.servings = data.servings
  if (data.prep_minutes != null) d.prep_minutes = data.prep_minutes
  if (data.cook_minutes != null) d.cook_minutes = data.cook_minutes
  if (data.ingredients?.length) d.ingredients = data.ingredients.join('\n')
  if (data.steps?.length) d.steps = data.steps.join('\n')
  if (data.image_url) d.image_url = data.image_url
  return d
}
