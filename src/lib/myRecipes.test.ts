import { describe, expect, it } from 'vitest'
import { draftToRecipe, emptyDraft, guessSection, parseIngredientLine, recipeToDraft, splitPastedRecipe } from './myRecipes'

describe('parseIngredientLine', () => {
  it('splits amounts and units from the food', () => {
    expect(parseIngredientLine('1 1/2 cups rolled oats')).toEqual({ amount: '1 1/2 cups', item: 'rolled oats', section: 'grains' })
    expect(parseIngredientLine('2 tbsp olive oil')).toMatchObject({ amount: '2 tbsp', item: 'olive oil', section: 'pantry' })
    expect(parseIngredientLine('½ tsp ground cumin')).toMatchObject({ amount: '½ tsp', item: 'ground cumin', section: 'spices' })
    expect(parseIngredientLine('3 cloves garlic, minced')).toMatchObject({ amount: '3 cloves', item: 'garlic, minced', section: 'produce' })
    expect(parseIngredientLine('1 (15 oz) can chickpeas')).toMatchObject({ amount: '1 (15 oz) can', item: 'chickpeas', section: 'protein' })
    expect(parseIngredientLine('2-3 carrots')).toMatchObject({ amount: '2-3', item: 'carrots' })
  })
  it('keeps lines without an amount whole', () => {
    expect(parseIngredientLine('- Salt and pepper')).toMatchObject({ amount: 'to taste', item: 'Salt and pepper', section: 'spices' })
    expect(parseIngredientLine('   ')).toBeUndefined()
  })
  it('guesses frozen before produce', () => expect(guessSection('frozen peas')).toBe('frozen'))
})

describe('splitPastedRecipe', () => {
  it('sorts text at its headings', () => {
    const p = splitPastedRecipe('Lentil Soup\nIngredients\n1 cup lentils\n4 cups broth\nInstructions\n1. Rinse lentils.\n2. Simmer 20 minutes.')
    expect(p).toEqual({ title: 'Lentil Soup', ingredients: '1 cup lentils\n4 cups broth', steps: 'Rinse lentils.\nSimmer 20 minutes.' })
  })
  it('treats text with no headings as steps', () => {
    expect(splitPastedRecipe('Mix it.\nBake it.')).toEqual({ ingredients: '', steps: 'Mix it.\nBake it.' })
  })
})

describe('drafts', () => {
  it('round-trips through a saved recipe', () => {
    const d = { ...emptyDraft(), title: ' Oat Bowl ', meal: 'breakfast', ingredients: '1 cup oats\nSalt', steps: '1. Cook oats.\nEat warmly.' }
    const r = draftToRecipe(d, 'rec-my-oat-bowl-x', 5)
    expect(r).toMatchObject({ id: 'rec-my-oat-bowl-x', title: 'Oat Bowl', tags: ['breakfast', 'mine'], mine: true, addedAt: 5, steps: ['Cook oats.', 'Eat warmly.'] })
    expect(r.ingredients).toHaveLength(2)
    expect(recipeToDraft(r).ingredients).toBe('1 cup oats\nSalt')
  })
})
