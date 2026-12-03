import { describe, expect, it } from 'vitest'
import { MEDITATION_AUDIO, captionAt, sectionAt } from './media'
import { getItem } from '.'

describe('recordings', () => {
  it('belong to real meditations, with captions in time order', () => {
    for (const [id, r] of Object.entries(MEDITATION_AUDIO)) {
      expect(getItem(id)?.type).toBe('meditation')
      const c = r.captions ?? []
      c.forEach((x, n) => { expect(x.end).toBeGreaterThan(x.start); if (n) expect(x.start).toBeGreaterThanOrEqual(c[n - 1].end) })
    }
  })
  it('shows each line as it is spoken, then lets it fade', () => {
    const c = MEDITATION_AUDIO['med-three-breath-reset-3'].captions!
    expect(captionAt(c, 5)).toBeUndefined() // music only before the first word
    expect(captionAt(c, 11)?.text).toMatch(/three minutes/)
    expect(captionAt(c, 40.5)).toBeUndefined() // quiet pause between lines
    expect(captionAt(c, 50)?.text).toMatch(/^First breath/)
    expect(sectionAt(c, 50)).toBe('Three breaths')
  })
})
