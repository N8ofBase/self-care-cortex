import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getItem } from '../content'
import type { Recipe } from '../content/types'
import { award } from '../lib/rpg'
import FavoriteButton from '../components/FavoriteButton'
import RecipeActions from '../components/RecipeActions'
import { db, type MyRecipe } from '../db'
import { useLive } from '../hooks/useLive'
import { deleteMyRecipe } from '../lib/myRecipes'

export default function RecipeDetail() {
  const { id = '' } = useParams()
  const lib = getItem<Recipe>(id)
  // Your own recipes load from the device; null means still loading.
  const mine = useLive<MyRecipe | undefined | null>(() => (id.startsWith('rec-my-') ? db.myRecipes.get(id) : Promise.resolve(undefined)), [id], null)
  const r: Recipe | undefined = lib?.type === 'recipe' ? lib : mine ?? undefined
  const [made, setMade] = useState(false)
  const nav = useNavigate()
  if (mine === null && !lib) return null
  if (!r || r.type !== 'recipe') return <p>Recipe not found. <Link to="/nutrition">Back</Link></p>
  return (
    <article className="stack">
      <Link to="/nutrition" className="back">← Nutrition</Link>
      <div className="row spread nowrap"><h1>{r.title}</h1><FavoriteButton id={r.id} /></div>
      {mine?.image_url && <img className="recipe-photo" src={mine.image_url} alt="" loading="lazy" referrerPolicy="no-referrer" onError={e => { e.currentTarget.style.display = 'none' }} />}
      {r.summary && <p>{r.summary}</p>}
      <p className="muted">Serves {r.servings} · {r.prep_minutes} min prep · {r.cook_minutes} min cook</p>
      {mine && (
        <p className="small muted">
          ✎ Your recipe{mine.source_url && <> · from <a href={mine.source_url} target="_blank" rel="noopener noreferrer">{hostOf(mine.source_url)} ↗</a></>}
          {' · '}<Link to={`/nutrition/edit/${mine.id}`}>Edit</Link>
        </p>
      )}
      {r.intention && <p className="intention">{r.intention}</p>}
      <RecipeActions recipe={r} />
      <section className="card">
        <h2>Ingredients</h2>
        <ul>{r.ingredients.map((i, n) => <li key={n}>{i.amount && i.amount !== 'to taste' ? `${i.amount} ` : ''}{i.item}{i.amount === 'to taste' ? ', to taste' : ''}</li>)}</ul>
      </section>
      <section className="card">
        <h2>Steps</h2>
        <ol>{r.steps.map((s, n) => <li key={n}>{s}</li>)}</ol>
      </section>
      {mine
        ? mine.nutrition_note && <section className="card"><h2>Notes</h2><p>{mine.nutrition_note}</p></section>
        : (
          <section className="card">
            <p><strong>Nourishment:</strong> {r.nutrition_note}</p>
            {r.allergens.filter(a => a !== 'none').length > 0 && <p><strong>Contains:</strong> {r.allergens.join(', ')}</p>}
            <h3>Swaps</h3>
            <ul>{r.swaps.map(s => <li key={s}>{s}</li>)}</ul>
          </section>
        )}
      {made
        ? <p className="intention">Nourished and noted. Enjoy every bite.</p>
        : <button className="btn wide" onClick={() => { award('cook'); setMade(true) }}>I made this</button>}
      {mine && (
        <button className="link-btn small danger" onClick={async () => {
          if (!confirm(`Delete "${mine.title}"? This removes it from your favorites and meal plan too.`)) return
          await deleteMyRecipe(mine.id); nav('/nutrition')
        }}>Delete this recipe</button>
      )}
    </article>
  )
}

const hostOf = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return 'the web' } }
