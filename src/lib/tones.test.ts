import { describe, expect, it } from 'vitest'
import { toneFor } from './tones'
import type { Meditation } from '../content/types'

const med = (theme: string, music?: Partial<Meditation['music']>) => ({ theme, music } as unknown as Meditation)

describe('toneFor', () => {
  it("uses the script's frequency and swell pace", () => {
    expect(toneFor(med('sleep', { center_hz: 432, pulse: 'Free time, swell every ~12s, slowing toward the end' })))
      .toEqual({ hz: 432, swell: 12, beat: 0.6 })
  })
  it('falls back gently when the script has no music notes', () => {
    expect(toneFor(med('stillness'))).toEqual({ hz: 432, swell: 10, beat: 0.8 })
    expect(toneFor(med('energy', { center_hz: 528, pulse: 'Soft pulse near walking pace' })).swell).toBe(10)
  })
})
