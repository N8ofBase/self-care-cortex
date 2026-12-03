import capybara from '../assets/avatars/capybara.svg'

/** Avatar choices, all open from the start. `img` is used when no emoji exists (e.g. capybara). */
export interface Avatar { id: string; name: string; icon?: string; img?: string }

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
]

export const DEFAULT_AVATAR = 'sprout'
export const avatarById = (id: string | undefined) => AVATARS.find(a => a.id === id) ?? AVATARS[0]
