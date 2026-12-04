/*
 * Soft pulsing solfeggio tones, made live with Web Audio so they need no files and work offline.
 * Each meditation gets its own variation: its script's center frequency, its breath-swell pace,
 * and a gentle pulse that suits its mood (slow for sleep and astral, brighter for energy and focus).
 */
import type { Meditation } from '../content/types'

export interface ToneSpec {
  /** The solfeggio center frequency from the script (e.g. 528). */
  hz: number
  /** Seconds for one slow swell, from the script's pulse note ("swell every ~10s"). */
  swell: number
  /** The soft beating pulse, in beats per second, from two voices set slightly apart. */
  beat: number
}

const BEAT: Record<string, number> = {
  sleep: 0.6, astral: 0.7, stillness: 0.8, 'de-stress': 0.9, balance: 1, virtues: 1,
  gratitude: 1.2, focus: 1.5, energy: 2,
}
const FALLBACK_HZ: Record<string, number> = { stillness: 432, sleep: 432, 'de-stress': 396, energy: 285, focus: 741, balance: 639, virtues: 639, astral: 963 }

/** Reads the tone variation for a meditation from its script's music notes. */
export function toneFor(m: Meditation): ToneSpec {
  const hz = m.music?.center_hz || FALLBACK_HZ[m.theme] || 528
  const swellMatch = m.music?.pulse?.match(/every ~?(\d+(?:\.\d+)?)\s*s/)
  const swell = swellMatch ? Math.min(20, Math.max(4, Number(swellMatch[1]))) : 10
  return { hz, swell, beat: BEAT[m.theme] ?? 1 }
}

export interface TonePlayer { play(): void; pause(): void; stop(): void }

/**
 * Starts nothing until play(). Layers: the center frequency (two voices a beat apart, so it pulses),
 * a warm octave below, and a faint fifth above, all breathing together on the slow swell.
 */
export function createTones(spec: ToneSpec, volume = 0.12): TonePlayer | undefined {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return undefined
  const ctx = new Ctx()
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)

  // Breath swell: the level rises and falls between about 55% and 100% over `swell` seconds.
  const swellGain = ctx.createGain()
  swellGain.gain.value = 0.775
  const lfo = ctx.createOscillator()
  lfo.frequency.value = 1 / spec.swell
  const lfoDepth = ctx.createGain()
  lfoDepth.gain.value = 0.225
  lfo.connect(lfoDepth).connect(swellGain.gain)
  swellGain.connect(master)

  // High frequencies (741, 852, 963) sound sharper, so they sit a little quieter.
  const tame = spec.hz > 700 ? 0.6 : 1
  const voice = (freq: number, level: number) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq
    const g = ctx.createGain(); g.gain.value = level
    o.connect(g).connect(swellGain); return o
  }
  const oscs = [
    voice(spec.hz, 0.35 * tame),
    voice(spec.hz + spec.beat, 0.35 * tame), // the pair beats softly at `beat` per second
    voice(spec.hz / 2, 0.45),
    voice(spec.hz * 1.5, 0.06 * tame),
    lfo,
  ]
  let started = false
  let playing = false
  const ramp = (to: number, secs: number) => {
    const t = ctx.currentTime
    master.gain.cancelScheduledValues(t)
    master.gain.setValueAtTime(master.gain.value, t)
    master.gain.linearRampToValueAtTime(to, t + secs)
  }
  return {
    play() {
      playing = true
      if (!started) { oscs.forEach(o => o.start()); started = true }
      ctx.resume().catch(() => {})
      ramp(volume, 3)
    },
    pause() {
      playing = false
      ramp(0, 0.8)
      setTimeout(() => { if (!playing) ctx.suspend().catch(() => {}) }, 900)
    },
    stop() {
      playing = false
      ramp(0, 1.5)
      setTimeout(() => ctx.close().catch(() => {}), 1600)
    },
  }
}
