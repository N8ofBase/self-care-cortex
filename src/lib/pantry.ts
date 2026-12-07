import type { Recipe, Section } from '../content/types'

// Staples we assume most kitchens have, so they never block a match or land on a list.
export const ASSUMED_STAPLES = ['salt', 'pepper', 'water', 'oil']

const DROP = /\b(dry|dried|fresh|frozen|canned|cooked|ground|large|small|plain|whole|chopped|sliced|minced)\b/g

function singular(w: string): string {
  if (w.length <= 3 || w.endsWith('ss')) return w
  if (w.endsWith('ies')) return w.slice(0, -3) + 'y'
  if (/(oes|shes|ches|xes)$/.test(w)) return w.slice(0, -2)
  if (w.endsWith('s')) return w.slice(0, -1)
  return w
}

/** Turns "canned black beans" or "Black Beans" into "black bean" for loose matching. */
export function normalize(name: string): string {
  return name.toLowerCase().replace(DROP, ' ').replace(/[^a-z ]/g, ' ').split(/\s+/).filter(Boolean)
    .map(singular)
    .join(' ')
}

// Words that name a part of a food, so "chicken" at home covers "chicken thighs" and "spinach" covers "spinach leaves".
const PARTS = new Set(['breast', 'thigh', 'drumstick', 'wing', 'fillet', 'filet', 'leaf', 'leave', 'floret', 'stalk', 'clove', 'head', 'bunch', 'sprig'])
const STAPLE_WORDS = new Set([...ASSUMED_STAPLES, 'and', 'to', 'taste', 'black', 'sea', 'kosher'])

/** The food itself, without notes after a comma or in brackets: "eggs, beaten" → "eggs". */
const foodOnly = (item: string) => item.split(/[,(]/)[0]

export function haveIngredient(pantry: string[], item: string): boolean {
  const target = normalize(foodOnly(item)) || normalize(item)
  if (ASSUMED_STAPLES.some(s => target === s)) return true
  // "salt and pepper to taste" or "kosher salt" are staples too, but "bell pepper" is not.
  const words = target.split(' ')
  if (words.some(w => ASSUMED_STAPLES.includes(w)) && words.every(w => STAPLE_WORDS.has(w))) return true
  return pantry.some(p => {
    const n = normalize(p)
    if (!n) return false
    if (n === target || target.endsWith(' ' + n) || n.endsWith(' ' + target)) return true
    return target.startsWith(n + ' ') && target.slice(n.length + 1).split(' ').every(w => PARTS.has(w))
  })
}

export interface RecipeFilters { maxMinutes?: number; tags?: string[]; avoidAllergens?: string[] }

export interface RecipeMatch {
  recipe: Recipe
  have: number
  total: number
  missing: { item: string; amount: string; section: Section }[]
}

export function matchRecipes(recipes: Recipe[], pantry: string[], f: RecipeFilters = {}): RecipeMatch[] {
  return recipes
    .filter(r => !f.maxMinutes || r.prep_minutes + r.cook_minutes <= f.maxMinutes)
    .filter(r => !f.tags?.length || f.tags.every(t => r.tags.includes(t)))
    .filter(r => !f.avoidAllergens?.length || !r.allergens.some(a => f.avoidAllergens!.includes(a)))
    .map(recipe => {
      const missing = recipe.ingredients.filter(i => !haveIngredient(pantry, i.item))
        .map(({ item, amount, section }) => ({ item, amount, section }))
      return { recipe, have: recipe.ingredients.length - missing.length, total: recipe.ingredients.length, missing }
    })
    .sort((a, b) => a.missing.length - b.missing.length || b.have - a.have)
}
