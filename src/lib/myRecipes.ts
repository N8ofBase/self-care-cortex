/*
 * Recipes people write themselves or bring in from a link. They live on the device (Dexie `myRecipes`)
 * and work everywhere library recipes do: search, favorites, the meal plan and the shopping list.
 */
import { getItem, recipes as libraryRecipes } from '../content'
import type { Ingredient, Recipe, Section } from '../content/types'
import { useMemo } from 'react'
import { db, type MyRecipe } from '../db'
import { useLive } from '../hooks/useLive'

export const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'] as const

/** The editable form of a recipe: ingredients and steps as plain lines. */
export interface RecipeDraft {
  title: string
  summary: string
  meal: string
  servings: number
  prep_minutes: number
  cook_minutes: number
  ingredients: string
  steps: string
  notes: string
  source_url?: string
  image_url?: string
}

export const emptyDraft = (): RecipeDraft => ({
  title: '', summary: '', meal: 'dinner', servings: 2, prep_minutes: 10, cook_minutes: 20, ingredients: '', steps: '', notes: '',
})

// ---------- ingredients ----------

const SECTION_WORDS: [Section, RegExp][] = [
  ['frozen', /\bfrozen\b/],
  ['spices', /\b(salt|pepper|cumin|paprika|cinnamon|oregano|thyme|basil|chili powder|turmeric|curry|nutmeg|ginger powder|garlic powder|onion powder|spice|seasoning|vanilla|bay lea|rosemary|coriander|cayenne|red pepper flakes)\b/],
  ['dairy', /\b(milk|cheese|yogurt|yoghurt|butter|cream|feta|parmesan|mozzarella|ricotta|egg|eggs|kefir)\b/],
  ['protein', /\b(chicken|beef|pork|turkey|salmon|tuna|fish|shrimp|tofu|tempeh|lentil|lentils|chickpea|chickpeas|beans|sausage|bacon|lamb|cod|seitan|edamame)\b/],
  ['grains', /\b(rice|oats|oat|quinoa|pasta|noodle|noodles|bread|tortilla|tortillas|flour|couscous|barley|farro|bulgur|pita|bun|buns|cracker|crackers)\b/],
  ['produce', /\b(onion|garlic|tomato|tomatoes|potato|potatoes|carrot|carrots|celery|pepper|peppers|spinach|kale|lettuce|cucumber|zucchini|broccoli|cauliflower|mushroom|mushrooms|lemon|lime|apple|apples|banana|bananas|berries|avocado|cilantro|parsley|herbs|ginger|scallion|scallions|squash|corn|peas|cabbage|orange|mint|basil leaves|fresh)\b/],
  ['pantry', /\b(oil|vinegar|sauce|broth|stock|honey|maple|sugar|nut|nuts|almonds?|peanuts?|cashews?|walnuts?|pecans?|pistachios?|tahini|seed|seeds|canned|can|jar|mustard|soy|miso|salsa|coconut|baking|cocoa|chocolate|raisins|dates)\b/],
]

/** A best guess at the store section, so the shopping list stays tidy. */
export function guessSection(item: string): Section {
  const s = item.toLowerCase()
  // Also try each word without a plural s, so "avocados" finds "avocado".
  const single = s.replace(/(\w{3,})(?:es|s)\b/g, '$1')
  for (const [section, re] of SECTION_WORDS) if (re.test(s) || re.test(single)) return section
  return 'other'
}

const UNITS = 'cups?|c|tablespoons?|tbsps?|tbs|T|teaspoons?|tsps?|t|ounces?|oz|fl oz|pounds?|lbs?|grams?|g|kilograms?|kg|ml|milliliters?|liters?|l|pinch(?:es)?|dash(?:es)?|cloves?|cans?|jars?|packages?|pkgs?|slices?|pieces?|sticks?|bunch(?:es)?|handfuls?|sprigs?|heads?|stalks?|leaves|large|medium|small|whole'
const NUM = '(?:\\d+\\s*[¼½¾⅓⅔⅛⅜⅝⅞]|\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?|[¼½¾⅓⅔⅛⅜⅝⅞])'
const QTY = `${NUM}(?:\\s*(?:-|–|to)\\s*${NUM})?`
// A unit only counts when a space, comma or the end follows it ("2 small-to-medium" keeps "small" in the food).
const LINE = new RegExp(`^(${QTY})?\\s*(\\(.*?\\)\\s*)?((?:${UNITS})\\.?(?=[\\s,]|$))?\\s*(?:of\\s+)?(.*)$`, 'i')

/** "1 1/2 cups rolled oats" → { amount: "1 1/2 cups", item: "rolled oats" }. Lines without an amount keep it empty. */
export function parseIngredientLine(raw: string): Ingredient | undefined {
  const line = raw.replace(/^[-*•▢☐\s]+/, '').replace(/\s+/g, ' ').trim()
  if (!line) return undefined
  const m = line.match(LINE)
  const qty = m?.[1]?.trim() ?? ''
  const unit = qty ? (m?.[3]?.trim() ?? '') : ''
  const note = qty ? (m?.[2]?.trim() ?? '') : ''
  const rest = qty ? (m?.[4] ?? '').trim() : line
  const item = (rest || line).replace(/^,\s*/, '')
  const amount = [qty, note, unit].filter(Boolean).join(' ')
  return { item, amount: amount || 'to taste', section: guessSection(item) }
}

const lines = (s: string) => s.split(/\r?\n/).map(l => l.trim()).filter(Boolean)

/** Pasted recipe text → ingredients and steps, split at headings like "Ingredients" and "Instructions". */
export function splitPastedRecipe(text: string): { title?: string; ingredients: string; steps: string } {
  const ls = lines(text)
  const ingAt = ls.findIndex(l => /^ingredients\b/i.test(l))
  const stepAt = ls.findIndex(l => /^(instructions|directions|method|steps|preparation)\b/i.test(l))
  if (ingAt < 0 && stepAt < 0) return { ingredients: '', steps: ls.join('\n') }
  const title = ingAt > 0 ? ls[0] : undefined
  const ing = ingAt >= 0 ? ls.slice(ingAt + 1, stepAt > ingAt ? stepAt : undefined) : []
  const st = stepAt >= 0 ? ls.slice(stepAt + 1, ingAt > stepAt ? ingAt : undefined) : []
  return { title, ingredients: ing.join('\n'), steps: st.map(s => s.replace(/^(step\s*)?\d+[.):]\s*/i, '')).join('\n') }
}

// ---------- drafts and saving ----------

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'recipe'
export const newRecipeId = (title: string) => `rec-my-${slug(title)}-${Date.now().toString(36)}`

const whole = (n: number, min = 0) => (Number.isFinite(n) ? Math.max(min, Math.round(n)) : min)

export function draftToRecipe(d: RecipeDraft, id: string, addedAt = Date.now()): MyRecipe {
  const ingredients = lines(d.ingredients).map(parseIngredientLine).filter((i): i is Ingredient => !!i)
  const title = d.title.trim() || 'My recipe'
  return {
    id, type: 'recipe', mine: true, addedAt, version: 1, level: 'beginner',
    title,
    summary: d.summary.trim(),
    tags: [d.meal, 'mine'],
    servings: whole(d.servings, 1),
    prep_minutes: whole(d.prep_minutes),
    cook_minutes: whole(d.cook_minutes),
    ingredients,
    steps: lines(d.steps).map(s => s.replace(/^(step\s*)?\d+[.):]\s*/i, '')),
    nutrition_note: d.notes.trim(),
    allergens: [],
    swaps: [],
    ...(d.source_url ? { source_url: d.source_url } : {}),
    ...(d.image_url ? { image_url: d.image_url } : {}),
  }
}

export function recipeToDraft(r: MyRecipe): RecipeDraft {
  return {
    title: r.title, summary: r.summary, meal: MEALS.find(m => r.tags.includes(m)) ?? 'dinner',
    servings: r.servings, prep_minutes: r.prep_minutes, cook_minutes: r.cook_minutes,
    ingredients: r.ingredients.map(i => (i.amount && i.amount !== 'to taste' ? `${i.amount} ${i.item}` : i.item)).join('\n'),
    steps: r.steps.join('\n'), notes: r.nutrition_note, source_url: r.source_url, image_url: r.image_url,
  }
}

export const saveMyRecipe = (r: MyRecipe) => db.myRecipes.put(r)

/** Removes a recipe and anything that pointed at it (favorite, plan entries). */
export async function deleteMyRecipe(id: string) {
  await db.transaction('rw', [db.myRecipes, db.favorites, db.plan], async () => {
    await db.myRecipes.delete(id)
    await db.favorites.delete(id)
    await db.plan.where('recipeId').equals(id).delete()
  })
}

// ---------- reading ----------

export const isMine = (r: Recipe): r is MyRecipe => (r as MyRecipe).mine === true

export function useMyRecipes(): MyRecipe[] {
  return useLive<MyRecipe[]>(() => db.myRecipes.toArray(), [], [])
}

/** Library recipes plus the person's own. */
export function useAllRecipes(): Recipe[] {
  const mine = useMyRecipes()
  return useMemo(() => (mine.length ? [...mine, ...libraryRecipes] : libraryRecipes), [mine])
}

/** A lookup that finds either kind of recipe by id. */
export function useRecipeLookup(): (id: string) => Recipe | undefined {
  const mine = useMyRecipes()
  const byId = new Map(mine.map(r => [r.id, r]))
  return (id: string) => byId.get(id) ?? (getItem<Recipe>(id)?.type === 'recipe' ? getItem<Recipe>(id) : undefined)
}
