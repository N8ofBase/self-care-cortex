import type { AffirmationSet, ContentItem, Exercise, Meditation, Recipe, Tip, Workout } from './types'

// Every JSON file in ./data is an array of spec-format items, bundled at build time (works offline).
const modules = import.meta.glob<ContentItem[]>('./data/*.json', { eager: true, import: 'default' })
export const library: ContentItem[] = Object.values(modules).flat()

const byId = new Map(library.map(i => [i.id, i]))
export const getItem = <T extends ContentItem>(id: string) => byId.get(id) as T | undefined
const ofType = <T extends ContentItem>(t: T['type']) => library.filter(i => i.type === t) as T[]

export const recipes = ofType<Recipe>('recipe')
export const exercises = ofType<Exercise>('exercise')
export const workouts = ofType<Workout>('workout')
export const meditations = ofType<Meditation>('meditation')
export const affirmationSets = ofType<AffirmationSet>('affirmation_set')
export const tips = ofType<Tip>('tip')
