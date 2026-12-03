import { describe, expect, it } from 'vitest'
import { library } from '.'
import { validateItem, validateLibrary } from './validate'

describe('content library', () => {
  it('has content', () => expect(library.length).toBeGreaterThan(0))
  it('follows the content format spec, with unique ids and working links', () => {
    expect(validateLibrary(library)).toEqual([])
  })
  it('accepts a v2 meditation music cue sheet, and catches a bad one', () => {
    const med = library.find(i => i.type === 'meditation')!
    const music = {
      track_id: null, center_hz: 528, nearest_note: 'C5 +16 cents', pulse: 'Free time', palette: 'Warm pad',
      cues: [
        { at_seconds: 0, section: 'Settling in', voice: 'Silent', music: 'Pad enters' },
        { at_seconds: 120, section: 'Returning', voice: 'Take a deeper breath.', music: 'Bowl strike' },
      ],
      mix_notes: ['Voice sits on top'],
    }
    expect(validateItem({ ...med, music })).toEqual([])
    expect(validateItem({ ...med, music: { ...music, track_id: 'snd-528-stillness-10' } })).toEqual([])
    expect(validateItem({ ...med, music: { ...music, cues: [...music.cues].reverse() } }).join()).toMatch(/time order/)
    expect(validateItem({ ...med, music: { ...music, center_hz: '528' } }).join()).toMatch(/center_hz/)
  })
  it('catches a bad item', () => {
    expect(validateItem({ id: 'Bad Id', type: 'recipe' }).length).toBeGreaterThan(0)
  })
})
