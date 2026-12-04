import { describe, expect, it } from 'vitest'
import { recipes } from '../content'
import { nextSuggestions, pantryName, suggestionPool } from './suggest'

describe('kitchen suggestions', () => {
  it('simplifies recipe ingredients into pantry names', () => {
    expect(pantryName('chicken breast or thighs')).toBe('chicken breast')
    expect(pantryName('shrimp, peeled')).toBe('shrimp')
    expect(pantryName('broth or water')).toBe('broth')
    expect(pantryName('dry green or brown lentils')).toBe('green lentils')
    expect(pantryName('cod or other white fish')).toBe('cod')
    expect(pantryName('ground cumin')).toBe('cumin')
  })
  const pool = suggestionPool(recipes)
  it('puts the most-used foods first and skips staples', () => {
    expect(pool.length).toBeGreaterThan(40)
    expect(pool).not.toContain('salt')
    expect(pool).not.toContain('oil')
    expect(new Set(pool).size).toBe(pool.length)
  })
  it('shows 8 at a time and refills when one is added', () => {
    const first = nextSuggestions(pool, [])
    expect(first).toHaveLength(8)
    const after = nextSuggestions(pool, [first[0]])
    expect(after).toHaveLength(8)
    expect(after).not.toContain(first[0])
    expect(after.slice(0, 7)).toEqual(first.slice(1))
  })
})
