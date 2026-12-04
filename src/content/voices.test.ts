import { describe, expect, it } from 'vitest'
import { GUIDED_VOICE } from './voices'
import { MEDITATION_AUDIO } from './media'
import { getItem } from '.'

describe('guided voices', () => {
  it('belong to real meditations that have no recording of their own', () => {
    for (const id of Object.keys(GUIDED_VOICE)) {
      expect(getItem(id)?.type, id).toBe('meditation')
      expect(MEDITATION_AUDIO[id], id).toBeUndefined()
    }
  })
  it('have captions in order, inside the track', () => {
    for (const [id, v] of Object.entries(GUIDED_VOICE)) {
      const c = v.captions ?? []
      expect(c.length, id).toBeGreaterThan(0)
      c.forEach((x, n) => {
        expect(x.end, id).toBeGreaterThan(x.start)
        if (n) expect(x.start, id).toBeGreaterThanOrEqual(c[n - 1].end)
      })
      expect(c[c.length - 1].end, id).toBeLessThanOrEqual(v.seconds)
    }
  })
})
