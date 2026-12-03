import { describe, expect, it } from 'vitest'
import { recipes } from '../content'
import { describeListResult, ingredientsToBuy } from './shopping'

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
    expect(describeListResult({ added: 1, atHome: 2, alreadyListed: 0 })).toBe('Added 1 item to your list. 2 already at home.')
    expect(describeListResult({ added: 0, atHome: 0, alreadyListed: 3 })).toBe('Nothing new to add. 3 already on your list.')
  })
})
