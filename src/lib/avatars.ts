/** Avatar choices. Most are open from the start; a few unlock as the character level rises. */
export interface Avatar { id: string; icon: string; name: string; unlockLevel: number }

export const AVATARS: Avatar[] = [
  { id: 'sprout', icon: '🌱', name: 'Sprout', unlockLevel: 1 },
  { id: 'owl', icon: '🦉', name: 'Owl', unlockLevel: 1 },
  { id: 'fox', icon: '🦊', name: 'Fox', unlockLevel: 1 },
  { id: 'turtle', icon: '🐢', name: 'Turtle', unlockLevel: 1 },
  { id: 'butterfly', icon: '🦋', name: 'Butterfly', unlockLevel: 1 },
  { id: 'bee', icon: '🐝', name: 'Bee', unlockLevel: 1 },
  { id: 'cat', icon: '🐱', name: 'Cat', unlockLevel: 1 },
  { id: 'dog', icon: '🐶', name: 'Dog', unlockLevel: 1 },
  { id: 'panda', icon: '🐼', name: 'Panda', unlockLevel: 1 },
  { id: 'frog', icon: '🐸', name: 'Frog', unlockLevel: 1 },
  { id: 'octopus', icon: '🐙', name: 'Octopus', unlockLevel: 1 },
  { id: 'whale', icon: '🐳', name: 'Whale', unlockLevel: 1 },
  { id: 'sunflower', icon: '🌻', name: 'Sunflower', unlockLevel: 1 },
  { id: 'mushroom', icon: '🍄', name: 'Mushroom', unlockLevel: 1 },
  { id: 'cactus', icon: '🌵', name: 'Cactus', unlockLevel: 1 },
  { id: 'moon', icon: '🌙', name: 'Moon', unlockLevel: 1 },
  { id: 'wave', icon: '🌊', name: 'Wave', unlockLevel: 1 },
  { id: 'mountain', icon: '⛰️', name: 'Mountain', unlockLevel: 1 },
  { id: 'lion', icon: '🦁', name: 'Lion', unlockLevel: 5 },
  { id: 'peacock', icon: '🦚', name: 'Peacock', unlockLevel: 5 },
  { id: 'rainbow', icon: '🌈', name: 'Rainbow', unlockLevel: 10 },
  { id: 'unicorn', icon: '🦄', name: 'Unicorn', unlockLevel: 10 },
  { id: 'dragon', icon: '🐉', name: 'Dragon', unlockLevel: 15 },
  { id: 'star', icon: '🌟', name: 'Shining Star', unlockLevel: 20 },
]

export const DEFAULT_AVATAR = 'sprout'
export const avatarById = (id: string | undefined) => AVATARS.find(a => a.id === id) ?? AVATARS[0]
