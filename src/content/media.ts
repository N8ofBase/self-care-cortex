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
  'med-walking-in-light-21': {
    src: '/audio/meditations/walking-in-light.mp3',
    narrator: 'Nate',
    musicIncluded: true,
    captions: [
      { start: 0.0, end: 2.8, section: 'Setting out', text: 'Welcome to this walk in light.' },
      { start: 3.0, end: 12.6, text: "For the next twenty minutes or so, we'll walk together, and let the love that is already inside you rise, hum and shine with every step." },
      { start: 14.7, end: 21.1, text: 'Keep your eyes open for this whole practice, and stay aware of the path, other people and any traffic around you.' },
      { start: 22.2, end: 29.0, text: "If you're near roads, keep the volume low enough to hear what's around you, or use just one earbud." },
      { start: 29.7, end: 36.1, text: 'If you walk with a cane, a walker or a wheelchair, everything here works at your own pace.' },
      { start: 36.9, end: 40.1, text: 'Wherever I say walk, move in whatever way is yours.' },
      { start: 41.3, end: 43.6, text: 'You can put your phone away now.' },
      { start: 43.7, end: 46.4, text: 'Everything you need will come through the sound.' },
      { start: 47.2, end: 50.5, text: 'Begin walking at an easy, natural pace.' },
      { start: 50.5, end: 55.2, text: "There's nowhere you need to get to. This walk is the adventure." },
      { start: 63.9, end: 67.5, section: 'Rooted in each step', text: 'Notice your feet meeting the ground.' },
      { start: 68.0, end: 73.6, text: 'Feel them rolling from heel to toe, then pushing off again.' },
      { start: 83.8, end: 90.0, text: 'With every step, imagine you are touching the living energy of the earth.' },
      { start: 90.5, end: 95.5, text: 'Steady. Ancient. Patient.' },
      { start: 110.0, end: 126.3, text: 'Now, as you breathe in, feel that earth energy rising gently up through the soles of your feet, into your ankles, your knees, your legs.' },
      { start: 133.3, end: 141.1, text: 'As you breathe out, let your shoulders drop, and let your arms swing loosely.' },
      { start: 152.3, end: 156.6, text: 'Let your breath find the rhythm of your steps.' },
      { start: 158.8, end: 164.9, text: 'In for four steps. Out for four steps.' },
      { start: 165.9, end: 169.2, text: 'The earth rising to meet you with each one.' },
      { start: 191.2, end: 197.4, text: 'Your body is carrying you through this beautiful world without being asked.' },
      { start: 198.5, end: 205.0, text: 'As you walk, silently give thanks to your body.' },
      { start: 244.3, end: 248.9, section: 'The hum of love', text: 'Now bring your attention to the center of your chest.' },
      { start: 250.3, end: 256.1, text: 'The light inside you is already there. It always has been.' },
      { start: 261.7, end: 264.5, text: 'Notice a gentle warmth there.' },
      { start: 265.1, end: 272.2, text: 'And within that warmth, a soft vibration, like a low, warm hum.' },
      { start: 281.3, end: 286.4, text: 'This is love. Not an idea of love.' },
      { start: 286.9, end: 291.7, text: 'The living vibration of it, right here inside you.' },
      { start: 305.9, end: 312.2, text: 'With each breath in, the hum grows a little stronger.' },
      { start: 313.1, end: 319.4, text: 'With each breath out, it spreads. Into your shoulders. Down your arms.' },
      { start: 320.0, end: 322.1, text: 'Into your hands.' },
      { start: 326.7, end: 336.4, text: 'Down through your belly, your hips, your legs, until it meets the earth energy rising through your feet.' },
      { start: 344.2, end: 350.6, text: 'Feel the vibration of love humming through every cell of your body as you walk.' },
      { start: 352.7, end: 353.6, text: 'Let it make you smile.' },
      { start: 407.2, end: 411.8, section: 'Light from the sky', text: "When it's safe, let your eyes lift to the sky." },
      { start: 414.4, end: 420.9, text: 'Notice its color. Its light. Its endless space.' },
      { start: 433.9, end: 443.4, text: 'Take a fuller breath, and imagine light from the whole sky flowing down through the top of your head.' },
      { start: 454.7, end: 468.0, text: 'It pours down through your face, your throat, and into your chest, where it meets the hum of love and the energy rising from the earth.' },
      { start: 478.2, end: 486.2, text: 'Earth energy rising from below. Light pouring in from above.' },
      { start: 486.5, end: 489.4, text: 'Love humming at the center.' },
      { start: 497.7, end: 504.5, text: 'You are a conduit, connecting the earth to the loving energy of the universe.' },
      { start: 506.1, end: 508.6, text: 'Walk with that for a while.' },
      { start: 563.8, end: 574.0, text: 'Let a quiet thank you rise for the beautiful sky, the steady earth, and the loving energy that fills you.' },
      { start: 575.0, end: 576.7, text: 'Thank you.' },
      { start: 602.9, end: 610.5, section: 'Everything alive', text: 'Now look for something green or growing. A tree. A patch of grass.' },
      { start: 611.0, end: 614.6, text: 'A weed pushing up through a crack in the sidewalk.' },
      { start: 620.6, end: 623.8, text: 'Let your eyes rest on it as you pass.' },
      { start: 624.4, end: 632.5, text: 'It is humming too, with the same life that hums in you, reaching toward the same light.' },
      { start: 645.0, end: 653.2, text: 'Every leaf, every root, every living thing is part of the same great song.' },
      { start: 662.8, end: 670.3, text: 'Silently thank each living thing you see, and feel its vibration joining yours.' },
      { start: 722.8, end: 731.7, section: 'One being, many faces', text: 'As you pass people, or animals, a dog on a leash, a bird on a branch, consider this.' },
      { start: 734.6, end: 739.5, text: 'The same light that shines in you is shining in them.' },
      { start: 740.5, end: 749.8, text: "Each being carries a piece of the Creator's perfection, experiencing this world from a different point of view." },
      { start: 759.2, end: 763.3, text: 'In a way, we are one being, divided.' },
      { start: 763.5, end: 768.0, text: 'Each of us seeing, feeling and learning for the whole.' },
      { start: 772.2, end: 779.8, text: 'As you pass someone, imagine for a moment seeing the world through their eyes.' },
      { start: 781.1, end: 786.1, text: 'Then silently wish them well, and send them a little of your light.' },
      { start: 795.2, end: 801.2, text: 'Giving light away never makes yours smaller. It grows.' },
      { start: 809.5, end: 818.9, text: 'If no one is around, think of someone you love, or someone who is hurting, and send your light to them as you walk.' },
      { start: 860.6, end: 866.4, section: 'Widening', text: 'Now, as you walk, let your light begin to widen.' },
      { start: 871.8, end: 878.4, text: 'Feel it fill the space around you. The path. The street.' },
      { start: 878.6, end: 881.6, text: 'The trees and homes nearby.' },
      { start: 891.9, end: 897.0, text: 'Let it widen to your whole neighborhood. Your whole city.' },
      { start: 897.5, end: 902.3, text: 'Every being in it, carrying the same light.' },
      { start: 912.3, end: 919.9, text: 'Wider still. The whole planet, glowing softly in the dark of space.' },
      { start: 920.0, end: 925.9, text: 'Every person. Every creature. Every living thing.' },
      { start: 934.0, end: 938.0, text: 'Beyond this world. Beyond this sky.' },
      { start: 938.5, end: 949.6, text: 'Past the moon and the sun and the stars, to countless other worlds, each one full of beings carrying the same spark of perfection.' },
      { start: 949.7, end: 961.0, text: 'And beyond even that, something deeper than everything.' },
      { start: 962.9, end: 968.7, text: 'Something every star and every soul is made from, and is returning to.' },
      { start: 973.8, end: 974.6, text: 'Love.' },
      { start: 1008.7, end: 1017.5, section: 'The still point', text: 'Unwavering. Unconditional. Unending. That love is not far away.' },
      { start: 1018.5, end: 1023.0, text: 'It lives at the still point at the heart of you.' },
      { start: 1037.3, end: 1044.8, text: 'In the center of that light, the whole universe is close.' },
      { start: 1051.8, end: 1055.9, text: 'Walk from that bright, humming center now.' },
      { start: 1057.2, end: 1060.4, text: 'Let each step be a quiet thank you.' },
      { start: 1099.3, end: 1102.8, section: 'Coming home', text: 'Begin to let your pace slow a little.' },
      { start: 1109.8, end: 1118.5, text: 'Feel the vibration of love in you now, humming from your chest all the way to your hands and feet.' },
      { start: 1119.0, end: 1122.7, text: 'Notice how much brighter you feel than when you began.' },
      { start: 1131.4, end: 1136.5, text: 'Think of everything you noticed on this walk, and carry them with you.' },
      { start: 1138.2, end: 1141.1, text: 'A tree. A face. The sky.' },
      { start: 1141.8, end: 1144.3, text: 'Let it remind you of this light.' },
      { start: 1154.0, end: 1159.8, text: 'When you come to a safe place, you might pause and stand still for a moment.' },
      { start: 1160.7, end: 1163.2, text: 'Feel your feet on the ground.' },
      { start: 1174.7, end: 1185.9, text: 'Take in one slow breath, and pull the energy of the earth up through your feet, brightening the light of your body.' },
      { start: 1190.5, end: 1197.9, text: 'As you breathe out, let it flow out through the top of your head, into the universe.' },
      { start: 1198.4, end: 1203.7, text: 'You are a channel of light between the earth and the stars.' },
      { start: 1212.8, end: 1215.6, text: 'Thank you for walking with me.' },
      { start: 1216.6, end: 1220.0, text: 'Go on as a light in the world.' },
      { start: 1222.0, end: 1225.4, text: 'You. Are. Love.' },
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
