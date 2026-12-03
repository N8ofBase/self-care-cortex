import { useState } from 'react'
import type { Recipe } from '../content/types'
import { db, type PlanItem } from '../db'
import { useLive } from '../hooks/useLive'
import { addToPlan, removeFromPlan } from '../lib/plan'
import { addRecipesToList, describeListResult } from '../lib/shopping'

/** "Meal plan" toggle for one recipe. */
export function PlanButton({ recipe, compact }: { recipe: Recipe; compact?: boolean }) {
  const planned = useLive<PlanItem[]>(() => db.plan.where('recipeId').equals(recipe.id).toArray(), [recipe.id], [])
  const on = planned.length > 0
  return (
    <button className={`btn ${on ? '' : 'ghost'} ${compact ? 'small-btn' : ''}`} aria-pressed={on}
      onClick={() => (on ? removeFromPlan(recipe.id) : addToPlan(recipe.id))}>
      {on ? '✓ In meal plan' : '+ Meal plan'}
    </button>
  )
}

/** Adds what a recipe needs (minus what's at home or already listed) to the shopping list. */
export function ListButton({ recipes, label = '+ Shopping list', compact }: { recipes: Recipe[]; label?: string; compact?: boolean }) {
  const [note, setNote] = useState<string>()
  return (
    <>
      <button className={`btn ghost ${compact ? 'small-btn' : ''}`} disabled={!recipes.length}
        onClick={async () => setNote(describeListResult(await addRecipesToList(recipes)))}>{label}</button>
      {note && <p className="small muted" role="status">{note}</p>}
    </>
  )
}

/** Both actions, side by side, for the recipe page. */
export default function RecipeActions({ recipe }: { recipe: Recipe }) {
  return (
    <div className="recipe-actions">
      <PlanButton recipe={recipe} />
      <ListButton recipes={[recipe]} />
    </div>
  )
}
