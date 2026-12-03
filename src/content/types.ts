// Types mirror the Self-Care Cortex content format spec exactly.
export type Level = 'beginner' | 'intermediate' | 'advanced'
export type ContentType =
  | 'recipe' | 'meal_plan' | 'workout' | 'exercise' | 'program'
  | 'meditation' | 'affirmation_set' | 'tip'

export interface BaseItem {
  id: string
  type: ContentType
  title: string
  summary: string
  level: Level
  tags: string[]
  intention?: string
  version: number
}

export type Section = 'produce' | 'protein' | 'dairy' | 'grains' | 'pantry' | 'frozen' | 'spices' | 'other'
export const SECTIONS: Section[] = ['produce', 'protein', 'dairy', 'grains', 'pantry', 'frozen', 'spices', 'other']

export interface Ingredient { item: string; amount: string; amount_metric?: string; section: Section }

export interface Recipe extends BaseItem {
  type: 'recipe'
  servings: number
  prep_minutes: number
  cook_minutes: number
  ingredients: Ingredient[]
  steps: string[]
  nutrition_note: string
  allergens: string[]
  swaps: string[]
}

export type Slot = 'breakfast' | 'lunch' | 'dinner' | 'snack'
export interface MealPlan extends BaseItem {
  type: 'meal_plan'
  days: { day: number; focus: string; meals: { slot: Slot; recipe_id: string | null; title: string }[] }[]
  grocery_list: { item: string; amount: string; section: Section }[]
  prep_tips: string[]
}

export interface Exercise extends BaseItem {
  type: 'exercise'
  muscles: string[]
  equipment: string[]
  how_to: string[]
  form_cues: string[]
  common_mistakes: string[]
  easier: string
  harder: string
}

export interface WorkoutItem { exercise_id: string; reps?: number; time_seconds?: number; rest_seconds?: number }
export interface WorkoutBlock { name: string; rounds?: number; items: WorkoutItem[] }
export interface Workout extends BaseItem {
  type: 'workout'
  duration_minutes: number
  equipment: string[]
  blocks: WorkoutBlock[]
  effort_guide: string
  safety_note: string
}

export interface Program extends BaseItem {
  type: 'program'
  weeks: { week: number; days: { day: number; workout_id: string | null; note?: string }[] }[]
  progression: string
  missed_day: string
}

export type MeditationStep = { kind: 'speak'; text: string } | { kind: 'pause'; seconds: number }
/** Spec v2: the cue sheet Nate composes to. track_id stays null until the finished track exists. */
export interface MusicCue { at_seconds: number; section: string; voice: string; music: string }
export interface MeditationMusic {
  track_id: string | null
  center_hz: number
  nearest_note: string
  pulse: string
  palette: string
  cues: MusicCue[]
  mix_notes: string[]
}
export interface Meditation extends BaseItem {
  type: 'meditation'
  duration_minutes: number
  theme: string
  sections: { name: string; approx_minutes: number; steps: MeditationStep[] }[]
  closing_line?: string
  music?: MeditationMusic
}

export interface AffirmationSet extends BaseItem { type: 'affirmation_set'; affirmations: string[] }

export type TipCategory = 'nutrition' | 'fitness' | 'meditation' | 'rest' | 'mindset'
export interface Tip extends BaseItem { type: 'tip'; category: TipCategory; idea: string; why: string; try_this: string }

export type ContentItem = Recipe | MealPlan | Exercise | Workout | Program | Meditation | AffirmationSet | Tip
