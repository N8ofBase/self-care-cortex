import capybara from '../assets/avatars/capybara.svg'

/** Avatar choices, all open from the start. `img` is used when no emoji exists (e.g. capybara). */
export type AvatarGroup = 'Creatures and nature' | 'Health and movement' | 'Spirit' | 'Zodiac'
export interface Avatar { id: string; name: string; icon?: string; img?: string; group?: AvatarGroup }
export const AVATAR_GROUPS: AvatarGroup[] = ['Creatures and nature', 'Health and movement', 'Spirit', 'Zodiac']

export const AVATARS: Avatar[] = [
  { id: 'sprout', icon: '🌱', name: 'Sprout' },
  { id: 'sloth', icon: '🦥', name: 'Sloth' },
  { id: 'capybara', img: capybara, name: 'Capybara' },
  { id: 'owl', icon: '🦉', name: 'Owl' },
  { id: 'fox', icon: '🦊', name: 'Fox' },
  { id: 'turtle', icon: '🐢', name: 'Turtle' },
  { id: 'butterfly', icon: '🦋', name: 'Butterfly' },
  { id: 'bee', icon: '🐝', name: 'Bee' },
  { id: 'cat', icon: '🐱', name: 'Cat' },
  { id: 'dog', icon: '🐶', name: 'Dog' },
  { id: 'panda', icon: '🐼', name: 'Panda' },
  { id: 'frog', icon: '🐸', name: 'Frog' },
  { id: 'octopus', icon: '🐙', name: 'Octopus' },
  { id: 'whale', icon: '🐳', name: 'Whale' },
  { id: 'sunflower', icon: '🌻', name: 'Sunflower' },
  { id: 'mushroom', icon: '🍄', name: 'Mushroom' },
  { id: 'cactus', icon: '🌵', name: 'Cactus' },
  { id: 'moon', icon: '🌙', name: 'Moon' },
  { id: 'wave', icon: '🌊', name: 'Wave' },
  { id: 'mountain', icon: '⛰️', name: 'Mountain' },
  { id: 'lion', icon: '🦁', name: 'Lion' },
  { id: 'peacock', icon: '🦚', name: 'Peacock' },
  { id: 'rainbow', icon: '🌈', name: 'Rainbow' },
  { id: 'unicorn', icon: '🦄', name: 'Unicorn' },
  { id: 'dragon', icon: '🐉', name: 'Dragon' },
  { id: 'star', icon: '🌟', name: 'Shining Star' },
  // Health and movement
  ...([
    ['yogi', '🧘', 'Yogi'], ['runner', '🏃', 'Runner'], ['hiker', '🥾', 'Hiker'], ['cyclist', '🚴', 'Cyclist'],
    ['swimmer', '🏊', 'Swimmer'], ['lifter', '🏋️', 'Lifter'], ['tumbler', '🤸', 'Tumbler'], ['dancer', '💃', 'Dancer'],
    ['avocado', '🥑', 'Avocado'], ['apple', '🍎', 'Apple'], ['broccoli', '🥦', 'Broccoli'], ['carrot', '🥕', 'Carrot'],
    ['water-drop', '💧', 'Water Drop'], ['tea', '🍵', 'Tea'], ['heart', '❤️', 'Heart'], ['sleepy', '😴', 'Good Sleep'],
  ] as const).map(([id, icon, name]) => ({ id, icon, name, group: 'Health and movement' as const })),
  // Spirit
  ...([
    ['lotus', '🪷', 'Lotus'], ['dove', '🕊️', 'Dove'], ['candle', '🕯️', 'Candle'], ['sparkles', '✨', 'Sparkles'],
    ['galaxy', '🌌', 'Galaxy'], ['planet', '🪐', 'Planet'], ['comet', '💫', 'Comet'], ['sunrise', '🌅', 'Sunrise'],
    ['tree', '🌳', 'Tree of Life'], ['yin-yang', '☯️', 'Balance'], ['peace', '☮️', 'Peace'], ['grateful', '🙏', 'Gratitude'],
  ] as const).map(([id, icon, name]) => ({ id, icon, name, group: 'Spirit' as const })),
  // Zodiac
  ...([
    ['aries', '♈', 'Aries'], ['taurus', '♉', 'Taurus'], ['gemini', '♊', 'Gemini'], ['cancer', '♋', 'Cancer'],
    ['leo', '♌', 'Leo'], ['virgo', '♍', 'Virgo'], ['libra', '♎', 'Libra'], ['scorpio', '♏', 'Scorpio'],
    ['sagittarius', '♐', 'Sagittarius'], ['capricorn', '♑', 'Capricorn'], ['aquarius', '♒', 'Aquarius'], ['pisces', '♓', 'Pisces'],
  ] as const).map(([id, icon, name]) => ({ id, icon: `${icon}\uFE0F`, name, group: 'Zodiac' as const })),
]

export const groupOf = (a: Avatar): AvatarGroup => a.group ?? 'Creatures and nature'

export const DEFAULT_AVATAR = 'sprout'
export const avatarById = (id: string | undefined) => AVATARS.find(a => a.id === id) ?? AVATARS[0]
