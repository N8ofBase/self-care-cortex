/*
 * Guided voices: a gentle generated voice reads each meditation that has no recording of its own.
 * Built by /mnt/project-files/meditations/source/tools/gen_voices.py (Kokoro, an open voice model),
 * with captions timed to the audio. The tracks are not bundled; they download on first play (lib/voiceCache).
 */
import type { Recording } from './media'
import data from './data-voices/voices.json'

interface VoiceEntry { voice: string; seconds: number; captions: Recording['captions'] }

export const GUIDED_VOICE: Record<string, Recording & { seconds: number }> = Object.fromEntries(
  Object.entries(data as Record<string, VoiceEntry>).map(([id, v]) => [id, {
    src: `/audio/voices/${v.voice.toLowerCase()}/${id}.mp3`, narrator: v.voice, captions: v.captions, seconds: v.seconds,
  }]),
)
