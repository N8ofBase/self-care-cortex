import type { Recipe } from '../content/types'
import { ASSUMED_STAPLES, normalize } from './pantry'

/** Turns a recipe ingredient into a simple pantry name: "chicken breast or thighs" -> "chicken breast", "shrimp, peeled" -> "shrimp". */
const PREP = /\b(cooked|canned|dry|dried|fresh|frozen|plain|shredded|crumbled|grated|chopped|ground|boneless|bone-in|extra-firm|light)\b/g

export function pantryName(item: string): string {
  const [a, b] = item.toLowerCase().replace(/\(.*?\)/g, '').split(',')[0].split(' or ').map(x => x.trim())
  // "dry green or brown lentils" -> "green lentils": the noun lives at the end of the second option
  const aw = a.split(' '), bw = b?.split(' ') ?? []
  const base = b && aw.length > 1 && bw.length > aw.length - 1 && bw.length > 1 ? `${a} ${bw[bw.length - 1]}` : a
  return base.replace(PREP, ' ').replace(/\s+/g, ' ').trim() || a
}

/**
 * Foods to suggest in the kitchen, most useful first: the ones the most recipes call for.
 * Staples everyone is assumed to have are left out.
 */
export function suggestionPool(recipes: Recipe[]): string[] {
  const count = new Map<string, { name: string; n: number }>()
  for (const r of recipes) {
    const seen = new Set<string>()
    for (const i of r.ingredients) {
      const name = pantryName(i.item)
      const key = normalize(name)
      if (!key || ASSUMED_STAPLES.includes(key) || seen.has(key)) continue
      seen.add(key)
      const c = count.get(key) ?? { name, n: 0 }
      c.n++
      count.set(key, c)
    }
  }
  return [...count.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)).map(c => c.name)
}

/**
 * The next `size` suggestions, skipping anything already in the kitchen. `page` steps through the rest
 * of the pool ("show other foods") and wraps around at the end.
 */
export function nextSuggestions(pool: string[], have: string[], size = 8, page = 0): string[] {
  const owned = new Set(have.map(normalize))
  const left = pool.filter(p => !owned.has(normalize(p)))
  if (left.length <= size) return left
  const start = (page * size) % left.length
  return [...left.slice(start), ...left.slice(0, start)].slice(0, size)
}
