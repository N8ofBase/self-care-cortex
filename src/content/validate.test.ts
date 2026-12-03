import { describe, expect, it } from 'vitest'
import { library } from '.'
import { validateItem, validateLibrary } from './validate'

describe('content library', () => {
  it('has content', () => expect(library.length).toBeGreaterThan(0))
  it('follows the content format spec, with unique ids and working links', () => {
    expect(validateLibrary(library)).toEqual([])
  })
  it('catches a bad item', () => {
    expect(validateItem({ id: 'Bad Id', type: 'recipe' }).length).toBeGreaterThan(0)
  })
})
