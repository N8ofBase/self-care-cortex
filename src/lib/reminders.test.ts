import { describe, expect, it } from 'vitest'
import { nudgesFor } from './reminders'

const at = (h: number) => new Date(2026, 11, 3, h, 0)
const day = (p = {}) => ({ date: '2026-12-03', water: 0, moved: 0 as const, stilled: 0 as const, ate: 0 as const, ...p })

describe('gentle reminders', () => {
  it('nudges a morning brush until it is done', () => {
    expect(nudgesFor(day(), at(8)).map(n => n.id)).toContain('n-brush-am')
    expect(nudgesFor(day({ brushAm: 1 }), at(8)).map(n => n.id)).not.toContain('n-brush-am')
  })
  it('nudges a night brush only in the evening', () => {
    expect(nudgesFor(day(), at(15)).map(n => n.id)).not.toContain('n-brush-pm')
    expect(nudgesFor(day(), at(21)).map(n => n.id)).toContain('n-brush-pm')
  })
  it('suggests water only when behind a gentle pace', () => {
    expect(nudgesFor(day({ water: 6 }), at(14)).map(n => n.id)).not.toContain('n-water')
    expect(nudgesFor(day({ water: 0 }), at(14)).map(n => n.id)).toContain('n-water')
  })
})
