import type { Stat } from './rpg'

/*
 * Title pools. Nate's picks (2026-12-03); the app awards them in list order.
 * Stat titles are spread evenly so every stat reaches its last title at level 30 (FINAL_TITLE_LEVEL in rpg.ts);
 * character titles change every 4 character levels. Past the end of a list, the last title stays.
 * Keep language inclusive: no Father/Son or gendered divine terms.
 */
export const STAT_TITLES: Record<Stat, string[]> = {
  nutrition: [
    'Kitchen Novice', 'Pantry Explorer', 'Spoon Apprentice', 'Home Cook', 'Garden Friend',
    'Soup Whisperer', 'Spice Seeker', 'Nourisher', 'Hearth Keeper', 'Feast Maker',
    'Kitchen Alchemist', 'Harvest Sage', 'Master of Nourishment',
  ],
  exercise: [
    'First Steps', 'Gentle Mover', 'Trail Walker', 'Rising Strength', 'Path Runner',
    'River Strider', 'Mountain Climber', 'Summit Seeker', 'Graceful Warrior', 'Strong Roots',
    'Living Temple',
  ],
  wisdom: [
    'Listener', 'Seeker', 'Gentle Mind', 'Contemplative', 'Star Gazer',
    'Truth Seeker', 'Inner Voyager', 'Peace Weaver', 'Soul Gardener', 'Living Light',
  ],
}

export const CHARACTER_TITLES = [
  'Wanderer', 'Seeker', 'Pathfinder', 'Bridge Builder', 'Rising Star',
  'Harmony Keeper', 'Radiant Soul', 'N.E.W. Being',
]
