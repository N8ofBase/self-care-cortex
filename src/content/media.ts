/*
 * Audio for Wisdom. Kept separate from the spec-format content so the content JSON stays exactly per spec.
 * Drop files in public/audio/ and list them here; the app shows players only for what exists.
 * Files are cached for offline use by the service worker (mp3/m4a/ogg).
 */

/** One spoken line, timed to the recording in seconds, so the words appear as they are said. */
export interface Caption { start: number; end: number; text: string; section?: string }

export interface Recording {
  src: string
  narrator?: string
  /** True when the music is mixed into the recording, so no extra track plays under it. */
  musicIncluded?: boolean
  /** Lines timed to the audio (from the actual take, which can differ a little from the script). */
  captions?: Caption[]
}

/** Recorded versions of meditations, keyed by meditation id (e.g. 'med-stillness-5'). */
export const MEDITATION_AUDIO: Record<string, Recording> = {
  'med-three-breath-reset-3': {
    src: '/audio/meditations/three-breath-reset.mp3',
    narrator: 'Nate',
    musicIncluded: true,
    captions: [
      { start: 9.7, end: 13.4, section: 'Arriving', text: "Let's take three minutes, just for you." },
      { start: 15.4, end: 20.7, text: 'Wherever you are, let your body be still for a moment.' },
      { start: 24.1, end: 28.1, text: 'Close your eyes and focus on your breathing.' },
      { start: 33.7, end: 35.8, text: 'Let your shoulders drop a little.' },
      { start: 41.3, end: 45.4, section: 'Three breaths', text: "We're going to take three cleansing, calming breaths." },
      { start: 47.4, end: 51.9, text: 'First breath. Breathe in slowly through your nose.' },
      { start: 56.2, end: 61.9, text: 'And let it out through your mouth, long and easy, as if through a straw.' },
      { start: 66.2, end: 72.8, text: 'Second breath. In, filling the belly, then the chest.' },
      { start: 76.9, end: 81.3, text: 'And out, letting the ribs soften and fall.' },
      { start: 86.0, end: 88.8, text: 'Third breath. In, gently.' },
      { start: 93.3, end: 99.7, text: 'And out, all the way, until you feel a small pause at the bottom.' },
      { start: 109.3, end: 116.2, section: 'Soft landing', text: 'Notice what changed, even a little. In your shoulders, your face.' },
      { start: 118.9, end: 126.1, text: "You don't have to solve anything right now. You're allowed to simply be here." },
      { start: 134.7, end: 140.4, text: 'There is a steadiness in you that is deeper than any moment.' },
      { start: 141.4, end: 146.5, text: 'Rest in that space. Be here.' },
      { start: 161.6, end: 165.5, section: 'Returning', text: 'Take one more easy breath.' },
      { start: 171.3, end: 179.5, text: "When you're ready, open your eyes and carry this calm into what comes next." },
    ],
  },
}

/** The caption to show at time `t`: each line stays a few seconds after it is spoken, then fades. */
export function captionAt(captions: Caption[], t: number, linger = 4): Caption | undefined {
  for (let n = captions.length - 1; n >= 0; n--) {
    const c = captions[n]
    if (t >= c.start - 0.3) return t <= c.end + linger ? c : undefined
  }
  return undefined
}

/** The section in play at time `t` (the latest caption at or before it that names one). */
export function sectionAt(captions: Caption[], t: number): string | undefined {
  let s: string | undefined
  for (const c of captions) { if (c.start - 0.3 > t) break; if (c.section) s = c.section }
  return s
}

/**
 * Finished music tracks, by file id. A meditation's `music.track_id` (spec v2) points here, and the
 * track plays under that meditation. Tracks listed here can also be chosen by hand for meditations without one.
 */
export const MUSIC_TRACKS: { id: string; title: string; src: string }[] = [
  // { id: 'snd-528-stillness-10', title: 'Stillness at 528 Hz', src: '/audio/music/snd-528-stillness-10.mp3' },
]

/** Where a track id's file lives: its MUSIC_TRACKS entry, or /audio/music/<id>.mp3 by convention. */
export const trackSrc = (trackId: string) =>
  MUSIC_TRACKS.find(t => t.id === trackId)?.src ?? `/audio/music/${trackId}.mp3`
