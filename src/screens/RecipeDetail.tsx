import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getItem } from '../content'
import type { Recipe } from '../content/types'
import { award } from '../lib/rpg'
import FavoriteButton from '../components/FavoriteButton'
import RecipeActions from '../components/RecipeActions'

export default function RecipeDetail() {
  const { id = '' } = useParams()
  const r = getItem<Recipe>(id)
  const [made, setMade] = useState(false)
  if (!r || r.type !== 'recipe') return <p>Recipe not found. <Link to="/nutrition">Back</Link></p>
  return (
    <article className="stack">
      <Link to="/nutrition" className="back">← Nutrition</Link>
      <div className="row spread nowrap"><h1>{r.title}</h1><FavoriteButton id={r.id} /></div>
      <p>{r.summary}</p>
      <p className="muted">Serves {r.servings} · {r.prep_minutes} min prep · {r.cook_minutes} min cook</p>
      {r.intention && <p className="intention">{r.intention}</p>}
      <RecipeActions recipe={r} />
      <section className="card">
        <h2>Ingredients</h2>
        <ul>{r.ingredients.map(i => <li key={i.item}>{i.amount} {i.item}</li>)}</ul>
      </section>
      <section className="card">
        <h2>Steps</h2>
        <ol>{r.steps.map((s, n) => <li key={n}>{s}</li>)}</ol>
      </section>
      <section className="card">
        <p><strong>Nourishment:</strong> {r.nutrition_note}</p>
        {r.allergens.filter(a => a !== 'none').length > 0 && <p><strong>Contains:</strong> {r.allergens.join(', ')}</p>}
        <h3>Swaps</h3>
        <ul>{r.swaps.map(s => <li key={s}>{s}</li>)}</ul>
      </section>
      {made
        ? <p className="intention">Nourished and noted. Enjoy every bite.</p>
        : <button className="btn wide" onClick={() => { award('cook'); setMade(true) }}>I made this</button>}
    </article>
  )
}
