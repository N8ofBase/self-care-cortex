import { describe, expect, it } from 'vitest'
import { findRecipe, minutes, toImport } from './parse.mjs'
import { privateIp } from './safefetch.mjs'

const page = (ld) => `<html><head><script type="application/ld+json">${JSON.stringify(ld)}</script></head><body></body></html>`

describe('recipe import parsing', () => {
  it('reads a Recipe inside @graph with HowToSections', () => {
    const html = page({ '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', name: 'x' },
      { '@type': ['Recipe'], name: 'Lemon &amp; Herb Chicken', description: '<p>Bright and easy.</p>', recipeYield: ['4', '4 servings'],
        prepTime: 'PT15M', totalTime: 'PT1H', recipeCategory: 'Main Course', image: [{ url: '/img/a.jpg' }],
        recipeIngredient: ['2 lb chicken thighs', '1 lemon'],
        recipeInstructions: [{ '@type': 'HowToSection', name: 'Prep', itemListElement: [{ '@type': 'HowToStep', text: 'Zest the lemon.' }] },
          { '@type': 'HowToStep', text: 'Roast 45 minutes.' }] },
    ] })
    expect(toImport(findRecipe(html), 'https://example.com/r/1')).toEqual({
      title: 'Lemon & Herb Chicken', summary: 'Bright and easy.', meal: 'dinner', servings: 4, prep_minutes: 15, cook_minutes: 45,
      ingredients: ['2 lb chicken thighs', '1 lemon'], steps: ['Zest the lemon.', 'Roast 45 minutes.'],
      image_url: 'https://example.com/img/a.jpg', source_url: 'https://example.com/r/1',
    })
  })
  it('splits a single block of numbered instructions', () => {
    const r = toImport({ '@type': 'Recipe', name: 'Toast', recipeIngredient: ['bread'], recipeInstructions: '1. Toast the bread. 2. Butter it.' }, 'https://e.com')
    expect(r.steps).toEqual(['Toast the bread.', 'Butter it.'])
  })
  it('returns nothing for pages without recipe data', () => {
    expect(findRecipe('<html><title>Hi</title></html>')).toBeUndefined()
    expect(toImport({ '@type': 'Recipe', name: 'Empty' }, 'https://e.com')).toBeUndefined()
  })
  it('reads durations', () => {
    expect(minutes('PT1H30M')).toBe(90); expect(minutes('P0DT0H20M')).toBe(20); expect(minutes('bad')).toBeUndefined()
  })
  it('refuses private addresses', () => {
    expect(privateIp('10.0.0.1')).toBe(true); expect(privateIp('169.254.169.254')).toBe(true); expect(privateIp('8.8.8.8')).toBe(false)
  })
})
