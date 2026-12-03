import { db } from '../db'

export const DAYS = [
  { id: 'mon', label: 'Mon' }, { id: 'tue', label: 'Tue' }, { id: 'wed', label: 'Wed' }, { id: 'thu', label: 'Thu' },
  { id: 'fri', label: 'Fri' }, { id: 'sat', label: 'Sat' }, { id: 'sun', label: 'Sun' },
]
/** Order for the plan view: Monday through Sunday, then meals with no day yet. */
export const dayOrder = (day?: string) => { const n = DAYS.findIndex(d => d.id === day); return n < 0 ? 99 : n }

export async function addToPlan(recipeId: string, day?: string) {
  await db.plan.add({ recipeId, day, addedAt: Date.now() })
}
export async function removeFromPlan(recipeId: string) {
  await db.plan.where('recipeId').equals(recipeId).delete()
}
