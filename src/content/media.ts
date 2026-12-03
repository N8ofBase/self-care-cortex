/*
 * Audio for Wisdom. Kept separate from the spec-format content so the content JSON stays exactly per spec.
 * Drop files in public/audio/ and list them here; the app shows players only for what exists.
 * Files are cached for offline use by the service worker (mp3/m4a/ogg).
 */

/** Recorded versions of meditations, keyed by meditation id (e.g. 'med-stillness-5'). */
export const MEDITATION_AUDIO: Record<string, { src: string; narrator?: string }> = {
  // 'med-stillness-5': { src: '/audio/med-stillness-5.mp3', narrator: 'Nate' },
}

/** Background music someone can play softly under a read-along meditation. */
export const MUSIC_TRACKS: { id: string; title: string; src: string }[] = [
  // { id: 'mus-morning-light', title: 'Morning Light', src: '/audio/music/morning-light.mp3' },
]
