import { describe, expect, it } from 'vitest'
import { haveIngredient, matchRecipes, normalize } from './pantry'
import { recipes } from '../content'

describe('pantry matching', () => {
  it('normalizes names loosely', () => {
    expect(normalize('Canned Black Beans')).toBe('black bean')
    expect(normalize('dry brown lentils')).toBe('brown lentil')
    expect(normalize('tomatoes')).toBe('tomato')
    expect(normalize('berries')).toBe('berry')
  })
  it('matches pantry words to recipe items', () => {
    expect(haveIngredient(['lentils'], 'dry brown lentils')).toBe(true)
    expect(haveIngredient(['eggs'], 'eggs')).toBe(true)
    expect(haveIngredient([], 'oil')).toBe(true)
    expect(haveIngredient(['rice'], 'black beans')).toBe(false)
  })
  it('ranks recipes by fewest missing items', () => {
    const m = matchRecipes(recipes, ['rolled oats', 'milk', 'yogurt', 'chia seeds', 'berries', 'cinnamon'])
    expect(m[0].recipe.id).toBe('rec-overnight-oats')
    expect(m[0].missing).toHaveLength(0)
  })
  it('filters by allergens and time', () => {
    const m = matchRecipes(recipes, [], { avoidAllergens: ['egg'], maxMinutes: 15 })
    expect(m.every(x => !x.recipe.allergens.includes('egg'))).toBe(true)
    expect(m.every(x => x.recipe.prep_minutes + x.recipe.cook_minutes <= 15)).toBe(true)
  })
})
