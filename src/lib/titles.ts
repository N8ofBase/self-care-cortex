import type { Stat } from './rpg'

/*
 * Title pools. Nate picks favorites; the app awards them in list order, one new title per tier.
 * Stat titles change every 3 levels; character titles every 4. Past the end of a list, the last title stays.
 * Keep language inclusive: no Father/Son or gendered divine terms.
 */
export const STAT_TITLES: Record<Stat, string[]> = {
  nutrition: [
    'Kitchen Novice', 'Pantry Explorer', 'Spoon Apprentice', 'Home Cook', 'Garden Friend',
    'Soup Whisperer', 'Spice Seeker', 'Market Wanderer', 'Bread Breaker', 'Nourisher',
    'Table Gatherer', 'Grain Keeper', 'Root Tender', 'Hearth Keeper', 'Orchard Steward',
    'Feast Maker', 'Kitchen Alchemist', 'Harvest Sage', 'Keeper of the Table', 'Master of Nourishment',
  ],
  exercise: [
    'First Steps', 'Gentle Mover', 'Morning Stretcher', 'Trail Walker', 'Steady Breath',
    'Rising Strength', 'Balance Seeker', 'Path Runner', 'Steady Strength', 'Flow Dancer',
    'River Strider', 'Mountain Climber', 'Vital Body', 'Wind Runner', 'Summit Seeker',
    'Graceful Warrior', 'Strong Roots', 'Tireless Heart', 'Living Temple', 'Unbroken Spirit',
  ],
  wisdom: [
    'Listener', 'Quiet Heart', 'Seeker', 'Candle Keeper', 'Dream Journaler',
    'Gentle Mind', 'Still Pond', 'Contemplative', 'Star Gazer', 'Lamp Lighter',
    'Truth Seeker', 'Open Heart', 'Inner Voyager', 'Keeper of Stillness', 'Light Bearer',
    'Mountain Mind', 'Peace Weaver', 'Soul Gardener', 'Still Water', 'Living Light',
  ],
}

export const CHARACTER_TITLES = [
  'Wanderer', 'Seeker', 'Pathfinder', 'Dawn Traveler', 'Kindled Spark',
  'Steward', 'Bridge Builder', 'Lantern Bearer', 'Kindled Soul', 'Rising Star',
  'Harmony Keeper', 'Morning Star', 'Whole Heart', 'Light Weaver', 'Radiant Soul',
  'Pilgrim of Light', 'Sage in Training', 'True North', 'Whole Person', 'N.E.W. Being',
]
