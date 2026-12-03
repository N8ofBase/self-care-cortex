import { SECTIONS, type ContentItem } from './types'

// Lightweight validator for the content format spec. Returns a list of problems (empty = valid).
const PREFIX: Record<string, string> = {
  recipe: 'rec-', meal_plan: 'mp-', workout: 'wo-', exercise: 'ex-', program: 'pg-',
  meditation: 'med-', affirmation_set: 'aff-', tip: 'tip-',
}
const LEVELS = ['beginner', 'intermediate', 'advanced']
const SLOTS = ['breakfast', 'lunch', 'dinner', 'snack']
const TIP_CATS = ['nutrition', 'fitness', 'meditation', 'rest', 'mindset']

type Obj = Record<string, unknown>
const isStr = (v: unknown): v is string => typeof v === 'string' && v.length > 0
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const isStrArr = (v: unknown) => Array.isArray(v) && v.every(isStr)

export function validateItem(raw: unknown): string[] {
  const errs: string[] = []
  if (!raw || typeof raw !== 'object') return ['not an object']
  const o = raw as Obj
  const where = String(o.id ?? '(no id)')
  const need = (cond: boolean, msg: string) => { if (!cond) errs.push(`${where}: ${msg}`) }

  need(isStr(o.type) && o.type in PREFIX, `unknown type "${String(o.type)}"`)
  need(isStr(o.id) && /^[a-z0-9-]+$/.test(o.id), 'id must be a lowercase slug')
  if (isStr(o.type) && isStr(o.id)) need(o.id.startsWith(PREFIX[o.type] ?? '?'), `id must start with "${PREFIX[o.type]}"`)
  need(isStr(o.title), 'title required')
  need(isStr(o.summary), 'summary required')
  need(LEVELS.includes(o.level as string), 'level must be beginner, intermediate or advanced')
  need(isStrArr(o.tags) && (o.tags as string[]).every(t => t === t.toLowerCase()), 'tags must be lowercase strings')
  need(o.intention === undefined || isStr(o.intention), 'intention must be a string if present')
  need(isNum(o.version), 'version must be a number')

  switch (o.type) {
    case 'recipe': {
      need(isNum(o.servings) && isNum(o.prep_minutes) && isNum(o.cook_minutes), 'servings, prep_minutes, cook_minutes required')
      need(Array.isArray(o.ingredients) && (o.ingredients as Obj[]).every(i =>
        isStr(i.item) && isStr(i.amount) && SECTIONS.includes(i.section as never)), 'each ingredient needs item, amount, valid section')
      need(isStrArr(o.steps), 'steps required')
      need(isStr(o.nutrition_note), 'nutrition_note required')
      need(isStrArr(o.allergens) && isStrArr(o.swaps), 'allergens and swaps required')
      break
    }
    case 'meal_plan': {
      need(Array.isArray(o.days) && (o.days as Obj[]).every(d => isNum(d.day) && Array.isArray(d.meals) &&
        (d.meals as Obj[]).every(m => SLOTS.includes(m.slot as string) && (m.recipe_id === null || isStr(m.recipe_id)))), 'days/meals malformed')
      need(Array.isArray(o.grocery_list), 'grocery_list required')
      need(isStrArr(o.prep_tips), 'prep_tips required')
      break
    }
    case 'exercise':
      need(isStrArr(o.muscles) && isStrArr(o.equipment) && isStrArr(o.how_to) && isStrArr(o.form_cues) && isStrArr(o.common_mistakes), 'exercise lists required')
      need(isStr(o.easier) && isStr(o.harder), 'easier and harder required')
      break
    case 'workout':
      need(isNum(o.duration_minutes) && isStrArr(o.equipment), 'duration_minutes and equipment required')
      need(Array.isArray(o.blocks) && (o.blocks as Obj[]).every(b => isStr(b.name) && Array.isArray(b.items) &&
        (b.items as Obj[]).every(i => isStr(i.exercise_id) && (isNum(i.reps) !== isNum(i.time_seconds)))), 'each block item needs exercise_id and exactly one of reps or time_seconds')
      need(isStr(o.effort_guide) && isStr(o.safety_note), 'effort_guide and safety_note required')
      break
    case 'program':
      need(Array.isArray(o.weeks), 'weeks required')
      need(isStr(o.progression) && isStr(o.missed_day), 'progression and missed_day required')
      break
    case 'meditation':
      need(isNum(o.duration_minutes) && isStr(o.theme), 'duration_minutes and theme required')
      need(Array.isArray(o.sections) && (o.sections as Obj[]).every(s => isStr(s.name) && Array.isArray(s.steps) &&
        (s.steps as Obj[]).every(st => (st.kind === 'speak' && isStr(st.text)) || (st.kind === 'pause' && isNum(st.seconds)))), 'sections/steps malformed')
      need(o.closing_line === undefined || isStr(o.closing_line), 'closing_line must be a string if present')
      if (o.music !== undefined) errs.push(...validateMusic(o.music, where))
      break
    case 'affirmation_set':
      need(isStrArr(o.affirmations), 'affirmations required')
      break
    case 'tip':
      need(TIP_CATS.includes(o.category as string), 'category invalid')
      need(isStr(o.idea) && isStr(o.why) && isStr(o.try_this), 'idea, why, try_this required')
      break
  }
  return errs
}

/** Spec v2: optional music cue sheet on a meditation. */
function validateMusic(raw: unknown, where: string): string[] {
  const errs: string[] = []
  const need = (cond: boolean, msg: string) => { if (!cond) errs.push(`${where}: music.${msg}`) }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return [`${where}: music must be an object`]
  const m = raw as Obj
  need(m.track_id === null || (isStr(m.track_id) && /^[a-z0-9-]+$/.test(m.track_id)), 'track_id must be null or a lowercase file id')
  need(isNum(m.center_hz) && m.center_hz > 0, 'center_hz must be a positive number')
  need(isStr(m.nearest_note) && isStr(m.pulse) && isStr(m.palette), 'nearest_note, pulse and palette are required')
  const cues = m.cues as Obj[]
  need(Array.isArray(cues) && cues.length > 0 && cues.every(c =>
    isNum(c.at_seconds) && c.at_seconds >= 0 && isStr(c.section) && isStr(c.voice) && isStr(c.music)), 'cues need at_seconds, section, voice and music')
  if (Array.isArray(cues)) need(cues.every((c, n) => n === 0 || (c.at_seconds as number) >= (cues[n - 1].at_seconds as number)), 'cues must be in time order')
  need(isStrArr(m.mix_notes), 'mix_notes must be a list of strings')
  return errs
}

/** Checks a whole library: each item, unique ids, and that every cross-reference resolves. */
export function validateLibrary(items: ContentItem[]): string[] {
  const errs = items.flatMap(validateItem)
  const ids = new Set<string>()
  for (const i of items) {
    if (ids.has(i.id)) errs.push(`${i.id}: duplicate id`)
    ids.add(i.id)
  }
  const ref = (from: string, to: string | null | undefined, prefix: string) => {
    if (to && to.startsWith(prefix) && !ids.has(to)) errs.push(`${from}: points to missing ${to}`)
  }
  for (const i of items) {
    if (i.type === 'workout') i.blocks.forEach(b => b.items.forEach(it => ref(i.id, it.exercise_id, 'ex-')))
    if (i.type === 'exercise') { ref(i.id, i.easier, 'ex-'); ref(i.id, i.harder, 'ex-') }
    if (i.type === 'meal_plan') i.days.forEach(d => d.meals.forEach(m => ref(i.id, m.recipe_id, 'rec-')))
    if (i.type === 'program') i.weeks.forEach(w => w.days.forEach(d => ref(i.id, d.workout_id, 'wo-')))
  }
  return errs
}
