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

describe('what the kitchen already has', () => {
  it('ignores prep notes after a comma or in brackets', () => {
    expect(haveIngredient(['eggs'], 'eggs, beaten')).toBe(true)
    expect(haveIngredient(['chicken breast'], 'chicken breasts (about 1 lb)')).toBe(true)
  })
  it('lets a food cover its parts, but not a different food', () => {
    expect(haveIngredient(['chicken'], 'chicken thighs')).toBe(true)
    expect(haveIngredient(['spinach'], 'spinach leaves')).toBe(true)
    expect(haveIngredient(['garlic'], 'garlic powder')).toBe(false)
    expect(haveIngredient(['rice'], 'rice vinegar')).toBe(false)
  })
  it('treats salt and pepper as staples, but not bell peppers or black beans', () => {
    expect(haveIngredient([], 'salt and pepper to taste')).toBe(true)
    expect(haveIngredient([], 'black pepper')).toBe(true)
    expect(haveIngredient([], 'bell pepper')).toBe(false)
    expect(haveIngredient([], 'black beans')).toBe(false)
  })
})
