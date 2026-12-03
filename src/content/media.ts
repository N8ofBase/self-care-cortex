/*
 * Audio for Wisdom. Kept separate from the spec-format content so the content JSON stays exactly per spec.
 * Drop files in public/audio/ and list them here; the app shows players only for what exists.
 * Files are cached for offline use by the service worker (mp3/m4a/ogg).
 */

/** Recorded versions of meditations, keyed by meditation id (e.g. 'med-stillness-5'). */
export const MEDITATION_AUDIO: Record<string, { src: string; narrator?: string }> = {
  // 'med-stillness-5': { src: '/audio/med-stillness-5.mp3', narrator: 'Nate' },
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
