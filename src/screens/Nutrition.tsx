import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { recipes } from '../content'
import { SECTIONS } from '../content/types'
import { db, type ListItem, type PantryItem } from '../db'
import { useLive } from '../hooks/useLive'
import { matchRecipes, type RecipeMatch } from '../lib/pantry'
import { addMissingToList } from '../lib/shopping'
import { award } from '../lib/rpg'
import StatHeader from '../components/StatHeader'

type View = 'kitchen' | 'recipes' | 'list'
const QUICK = ['eggs', 'rice', 'oats', 'milk', 'black beans', 'lentils', 'onion', 'garlic', 'carrots', 'tortillas', 'frozen vegetables', 'yogurt', 'berries', 'soy sauce', 'canned tomatoes', 'broth']
const ALLERGENS = ['milk', 'egg', 'soy', 'wheat', 'peanut', 'tree nut', 'fish', 'shellfish', 'sesame']

export default function Nutrition() {
  const [view, setView] = useState<View>('kitchen')
  return (
    <div className="stack">
      <StatHeader stat="nutrition" line="Nourish the body that carries you." />
      <div className="segmented" role="tablist">
        {(['kitchen', 'recipes', 'list'] as View[]).map(v => (
          <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}>
            {v === 'kitchen' ? 'My Kitchen' : v === 'recipes' ? 'Recipes' : 'Shopping List'}
          </button>
        ))}
      </div>
      {view === 'kitchen' && <Kitchen onDone={() => setView('recipes')} />}
      {view === 'recipes' && <Recipes />}
      {view === 'list' && <ShoppingList />}
    </div>
  )
}

function Kitchen({ onDone }: { onDone: () => void }) {
  const pantry = useLive<PantryItem[]>(() => db.pantry.orderBy('name').toArray(), [], [])
  const [text, setText] = useState('')
  const names = new Set(pantry.map(p => p.name))
  const add = async (name: string) => {
    const n = name.trim().toLowerCase()
    if (n && !names.has(n)) { await db.pantry.add({ name: n, addedAt: Date.now() }); await award('pantry') }
  }
  return (
    <>
      <section className="card">
        <h2>What do you have at home?</h2>
        <form className="row" onSubmit={e => { e.preventDefault(); add(text); setText('') }}>
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Add a food, like spinach" aria-label="Add a food" />
          <button className="btn">Add</button>
        </form>
        <div className="chips">
          {QUICK.filter(q => !names.has(q)).map(q => (
            <button key={q} className="chip" onClick={() => add(q)}>+ {q}</button>
          ))}
        </div>
      </section>
      <section className="card">
        <h2>In your kitchen ({pantry.length})</h2>
        {pantry.length === 0 && <p className="muted">Nothing yet. Tap a few foods above to begin.</p>}
        <div className="chips">
          {pantry.map(p => (
            <button key={p.id} className="chip have" onClick={() => db.pantry.delete(p.id!)} aria-label={`Remove ${p.name}`}>
              {p.name} ✕
            </button>
          ))}
        </div>
        {pantry.length > 0 && <button className="btn wide" onClick={onDone}>Find recipes</button>}
      </section>
    </>
  )
}

function Recipes() {
  const pantry = useLive<PantryItem[]>(() => db.pantry.toArray(), [], [])
  const [maxMinutes, setMaxMinutes] = useState<number | undefined>()
  const [vegetarian, setVegetarian] = useState(false)
  const [avoid, setAvoid] = useState<string[]>([])
  const matches = useMemo(() => matchRecipes(recipes, pantry.map(p => p.name), {
    maxMinutes, tags: vegetarian ? ['vegetarian'] : [], avoidAllergens: avoid,
  }), [pantry, maxMinutes, vegetarian, avoid])
  const ready = matches.filter(m => m.missing.length === 0)
  const almost = matches.filter(m => m.missing.length > 0 && m.missing.length <= 3)
  const more = matches.filter(m => m.missing.length > 3)

  return (
    <>
      <section className="card">
        <div className="chips">
          {[15, 30, 45].map(n => (
            <button key={n} className={`chip ${maxMinutes === n ? 'on' : ''}`} onClick={() => setMaxMinutes(maxMinutes === n ? undefined : n)}>
              ≤ {n} min
            </button>
          ))}
          <button className={`chip ${vegetarian ? 'on' : ''}`} onClick={() => setVegetarian(!vegetarian)}>Vegetarian</button>
        </div>
        <details>
          <summary>Allergies to avoid</summary>
          <div className="chips">
            {ALLERGENS.map(a => (
              <button key={a} className={`chip ${avoid.includes(a) ? 'on' : ''}`}
                onClick={() => setAvoid(avoid.includes(a) ? avoid.filter(x => x !== a) : [...avoid, a])}>
                No {a}
              </button>
            ))}
          </div>
          <p className="muted small">Always check labels too; ingredients can hide allergens.</p>
        </details>
      </section>
      <RecipeGroup title="Ready now" items={ready} empty="Add a few more foods to your kitchen to see what you can make." />
      <RecipeGroup title="Almost there" items={almost} />
      <RecipeGroup title="With a shopping trip" items={more} />
    </>
  )
}

function RecipeGroup({ title, items, empty }: { title: string; items: RecipeMatch[]; empty?: string }) {
  if (!items.length && !empty) return null
  return (
    <section className="stack-sm">
      <h2 className="section-title">{title}</h2>
      {!items.length && <p className="muted">{empty}</p>}
      {items.map(m => (
        <article key={m.recipe.id} className="card item-card">
          <Link to={`/nutrition/recipe/${m.recipe.id}`}>
            <h3>{m.recipe.title}</h3>
            <p className="muted">{m.recipe.prep_minutes + m.recipe.cook_minutes} min · {m.have} of {m.total} on hand</p>
          </Link>
          {m.missing.length > 0 && (
            <>
              <p className="small">Missing: {m.missing.map(i => i.item).join(', ')}</p>
              <button className="btn ghost" onClick={() => addMissingToList(m)}>Add missing to list</button>
            </>
          )}
        </article>
      ))}
    </section>
  )
}

function ShoppingList() {
  const list = useLive<ListItem[]>(() => db.list.toArray(), [], [])
  const share = async () => {
    const text = SECTIONS.map(s => {
      const items = list.filter(i => i.section === s && !i.done)
      return items.length ? `${s.toUpperCase()}\n${items.map(i => `- ${i.item} (${i.amount})`).join('\n')}` : ''
    }).filter(Boolean).join('\n\n')
    if (navigator.share) await navigator.share({ title: 'Shopping list', text }).catch(() => {})
    else await navigator.clipboard.writeText(text)
  }
  if (!list.length) return <section className="card"><p className="muted">Your list is empty. Add missing items from any recipe.</p></section>
  return (
    <section className="card">
      {SECTIONS.map(s => {
        const items = list.filter(i => i.section === s)
        if (!items.length) return null
        return (
          <div key={s} className="list-section">
            <h3>{s}</h3>
            {items.map(i => (
              <label key={i.id} className={`check ${i.done ? 'done' : ''}`}>
                <input type="checkbox" checked={!!i.done} onChange={async () => { await db.list.update(i.id!, { done: i.done ? 0 : 1 }); if (!i.done) await award('shop') }} />
                <span>{i.item}</span><span className="muted small">{i.amount}</span>
              </label>
            ))}
          </div>
        )
      })}
      <div className="row">
        <button className="btn" onClick={share}>Share list</button>
        <button className="btn ghost" onClick={() => db.list.where('done').equals(1).delete()}>Clear checked</button>
      </div>
    </section>
  )
}
