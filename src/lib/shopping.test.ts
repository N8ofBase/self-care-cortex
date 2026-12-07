import { describe, expect, it } from 'vitest'
import { recipes } from '../content'
import { describeListResult, ingredientsToBuy, isListed, parseListEntry } from './shopping'

const byId = (id: string) => recipes.find(r => r.id === id)!

describe('shopping list from recipes', () => {
  it('skips what is at home and what is already listed', () => {
    const r = recipes[0]
    const [first, second] = r.ingredients
    const buy = ingredientsToBuy([r], [first.item], [second.item])
    expect(buy.map(b => b.item)).not.toContain(first.item)
    expect(buy.map(b => b.item)).not.toContain(second.item)
    expect(buy.result.atHome).toBeGreaterThanOrEqual(1)
    expect(buy.result.alreadyListed).toBe(1)
  })
  it('lists a shared ingredient once across a meal plan', () => {
    const plan = recipes.slice(0, 6)
    const buy = ingredientsToBuy(plan, [], [])
    const names = buy.map(b => b.item.toLowerCase())
    expect(new Set(names).size).toBe(names.length)
    expect(byId(plan[0].id)).toBeTruthy()
  })
  it('says what happened in plain words', () => {
    expect(describeListResult({ added: 1, atHome: 2, alreadyListed: 0, atHomeItems: ['oats', 'milk'] }))
      .toBe("Added 1 item to your list. Skipped what's in your kitchen: oats, milk.")
    expect(describeListResult({ added: 0, atHome: 0, alreadyListed: 3 })).toBe('Nothing new to add. 3 already on your list.')
  })
})

describe('items added by hand', () => {
  it('splits an amount from the item and guesses the aisle', () => {
    expect(parseListEntry('2 avocados')).toEqual({ item: 'avocados', amount: '2', section: 'produce' })
    expect(parseListEntry('paper towels')).toEqual({ item: 'paper towels', amount: '', section: 'other' })
    expect(parseListEntry('   ')).toBeUndefined()
  })
  it('knows what is already on the list, ignoring checked items', () => {
    const list = [{ item: 'Avocados', done: 0 as const }, { item: 'milk', done: 1 as const }]
    expect(isListed('avocados', list)).toBe(true)
    expect(isListed('milk', list)).toBe(false)
  })
})
