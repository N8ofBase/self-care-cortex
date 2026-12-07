import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { recipes } from '../content'
import { SECTIONS, type Recipe, type Section } from '../content/types'
import { db, type Favorite, type ListItem, type PantryItem, type PlanItem } from '../db'
import { useLive } from '../hooks/useLive'
import { matchRecipes, type RecipeMatch } from '../lib/pantry'
import { addListEntry, addMissingToList, removeListItem, restoreListItem, updateListItem } from '../lib/shopping'
import { award } from '../lib/rpg'
import StatHeader from '../components/StatHeader'
import FavoriteButton from '../components/FavoriteButton'
import DailyCare from '../components/DailyCare'
import { ListButton, PlanButton } from '../components/RecipeActions'
import { DAYS, dayOrder } from '../lib/plan'
import { pickForToday } from '../lib/daily'
import { nextSuggestions, suggestionPool } from '../lib/suggest'
import { isMine, useAllRecipes, useRecipeLookup } from '../lib/myRecipes'

type View = 'kitchen' | 'recipes' | 'library' | 'plan' | 'list'
// Suggested foods come from the recipes themselves, most-used first, 8 at a time.
const SUGGEST = suggestionPool(recipes)
const KITCHEN_PREVIEW = 12
const ALLERGENS = ['milk', 'egg', 'soy', 'wheat', 'peanut', 'tree nut', 'fish', 'shellfish', 'sesame']

export default function Nutrition() {
  const [view, setView] = useState<View>('kitchen')
  return (
    <div className="stack">
      <StatHeader stat="nutrition" line="Nourish the body that carries you." />
      <DailyCare />
      <div className="segmented" role="tablist">
        {(['kitchen', 'recipes', 'library', 'plan', 'list'] as View[]).map(v => (
          <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)}>
            {{ kitchen: 'Kitchen', recipes: 'Ideas', library: 'Recipes', plan: 'Plan', list: 'List' }[v]}
          </button>
        ))}
      </div>
      {view === 'kitchen' && <Kitchen onDone={() => setView('recipes')} />}
      {view === 'recipes' && <Recipes />}
      {view === 'library' && <Library />}
      {view === 'plan' && <MealPlan onList={() => setView('list')} />}
      {view === 'list' && <ShoppingList />}
    </div>
  )
}

function Kitchen({ onDone }: { onDone: () => void }) {
  const pantry = useLive<PantryItem[]>(() => db.pantry.toArray().then(p => p.sort((a, b) => b.addedAt - a.addedAt)), [], [])
  const [text, setText] = useState('')
  const [page, setPage] = useState(0)
  const [showAll, setShowAll] = useState(false)
  const names = new Set(pantry.map(p => p.name))
  const add = async (name: string) => {
    const n = name.trim().toLowerCase()
    if (n && !names.has(n)) { await db.pantry.add({ name: n, addedAt: Date.now() }); await award('pantry') }
  }
  // Tapping a suggestion adds it, and the next most useful food slides into its place.
  const suggestions = nextSuggestions(SUGGEST, pantry.map(p => p.name), 8, page)
  const shown = showAll ? pantry : pantry.slice(0, KITCHEN_PREVIEW)
  return (
    <>
      <section className="card">
        <h2>What do you have at home?</h2>
        <form className="row" onSubmit={e => { e.preventDefault(); add(text); setText('') }}>
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Add a food, like spinach" aria-label="Add a food" />
          <button className="btn">Add</button>
        </form>
        <p className="muted small">Tap what you have. Each one makes room for another.</p>
        <div className="chips suggest-grid">
          {suggestions.map(q => (
            <button key={q} className="chip suggest" onClick={() => add(q)}>+ {q}</button>
          ))}
        </div>
        <button className="link-btn small" onClick={() => setPage(page + 1)}>↻ Show other foods</button>
      </section>
      <section className="card">
        <h2>In your kitchen ({pantry.length})</h2>
        {pantry.length === 0 && <p className="muted">Nothing yet. Tap a few foods above to begin.</p>}
        <div className="chips">
          {shown.map(p => (
            <button key={p.id} className="chip have" onClick={() => db.pantry.delete(p.id!)} aria-label={`Remove ${p.name}`}>
              {p.name} ✕
            </button>
          ))}
        </div>
        {pantry.length > KITCHEN_PREVIEW && (
          <button className="link-btn small" onClick={() => setShowAll(!showAll)}>
            {showAll ? 'Show less' : `Show all ${pantry.length}`}
          </button>
        )}
        {pantry.length > 0 && <button className="btn wide" onClick={onDone}>Find recipes</button>}
      </section>
    </>
  )
}

const PAGE = 5

/** Recipes ranked by what's in the kitchen, five at a time, with a button for other ideas. */
function Recipes() {
  const pantry = useLive<PantryItem[]>(() => db.pantry.toArray(), [], [])
  const [maxMinutes, setMaxMinutes] = useState<number | undefined>()
  const [vegetarian, setVegetarian] = useState(false)
  const [avoid, setAvoid] = useState<string[]>([])
  const [page, setPage] = useState(0)
  const all = useAllRecipes()
  const matches = useMemo(() => matchRecipes(all, pantry.map(p => p.name), {
    maxMinutes, tags: vegetarian ? ['vegetarian'] : [], avoidAllergens: avoid,
  }), [all, pantry, maxMinutes, vegetarian, avoid])
  const pages = Math.max(1, Math.ceil(matches.length / PAGE))
  const shown = matches.slice((page % pages) * PAGE, (page % pages) * PAGE + PAGE)
  const setFilter = (fn: () => void) => { fn(); setPage(0) }

  return (
    <>
      <TodaysPicks />
      <section className="card">
        <div className="chips">
          {[15, 30, 45].map(n => (
            <button key={n} className={`chip ${maxMinutes === n ? 'on' : ''}`} onClick={() => setFilter(() => setMaxMinutes(maxMinutes === n ? undefined : n))}>
              ≤ {n} min
            </button>
          ))}
          <button className={`chip ${vegetarian ? 'on' : ''}`} onClick={() => setFilter(() => setVegetarian(!vegetarian))}>Vegetarian</button>
        </div>
        <details>
          <summary>Allergies to avoid</summary>
          <div className="chips">
            {ALLERGENS.map(a => (
              <button key={a} className={`chip ${avoid.includes(a) ? 'on' : ''}`}
                onClick={() => setFilter(() => setAvoid(avoid.includes(a) ? avoid.filter(x => x !== a) : [...avoid, a]))}>
                No {a}
              </button>
            ))}
          </div>
          <p className="muted small">Always check labels too; ingredients can hide allergens.</p>
        </details>
      </section>
      {pantry.length === 0 && <p className="muted">Add foods in My Kitchen to see what you can make now. Here are some ideas to start.</p>}
      {shown.length === 0 && <p className="muted">No recipes match these filters yet. Try removing one.</p>}
      <section className="stack-sm">
        {shown.map(m => <RecipeCard key={m.recipe.id} recipe={m.recipe} match={m} />)}
      </section>
      {pages > 1 && (
        <button className="btn ghost wide" onClick={() => setPage(p => p + 1)}>
          ↻ Show other ideas <span className="muted small">&nbsp;({(page % pages) + 1} of {pages})</span>
        </button>
      )}
    </>
  )
}

const MEAL_TAGS = ['breakfast', 'lunch', 'dinner', 'snack']

/** One breakfast, lunch and dinner picked fresh each day; "other picks" shuffles again. */
function TodaysPicks() {
  const [salt, setSalt] = useState(0)
  const chosen = new Set<string>()
  const picks = (['breakfast', 'lunch', 'dinner'] as const).map(meal => {
    // A recipe tagged for two meals can only be picked once a day.
    const pool = recipes.filter(r => r.tags.includes(meal) && !chosen.has(r.id))
    const recipe = pickForToday(pool, salt * 7 + meal.length)
    if (recipe) chosen.add(recipe.id)
    return { meal, recipe }
  })
  return (
    <section className="card">
      <p className="eyebrow">Today's table</p>
      {picks.map(({ meal, recipe: r }) => r && (
        <div key={meal} className="row spread nowrap fav-row">
          <Link to={`/nutrition/recipe/${r.id}`} className="grow">
            <span className="muted small">{meal[0].toUpperCase() + meal.slice(1)}</span><br />{r.title}
          </Link>
          <PlanButton recipe={r} compact />
        </div>
      ))}
      <button className="link-btn small" onClick={() => setSalt(salt + 1)}>↻ Other picks</button>
    </section>
  )
}

/** The whole recipe collection: search, meal filters and favorites. */
function Library() {
  const favs = useLive<Favorite[]>(() => db.favorites.toArray(), [], [])
  const favIds = new Set(favs.map(f => f.id))
  const [q, setQ] = useState('')
  const [onlyFavs, setOnlyFavs] = useState(false)
  const [meal, setMeal] = useState<string>()
  const [onlyMine, setOnlyMine] = useState(false)
  const all = useAllRecipes()
  const mineCount = all.filter(isMine).length
  const query = q.trim().toLowerCase()
  const list = all
    .filter(r => !onlyFavs || favIds.has(r.id))
    .filter(r => !onlyMine || isMine(r))
    .filter(r => !meal || r.tags.includes(meal))
    .filter(r => !query || r.title.toLowerCase().includes(query) || r.tags.some(t => t.includes(query))
      || r.ingredients.some(i => i.item.toLowerCase().includes(query)))
    .sort((a, b) => a.title.localeCompare(b.title))
  return (
    <>
      <Link to="/nutrition/new" className="btn wide">+ Add your own recipe or import a link</Link>
      <section className="card">
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search recipes or ingredients" aria-label="Search recipes" />
        <div className="chips">
          <button className={`chip ${onlyFavs ? 'on' : ''}`} onClick={() => setOnlyFavs(!onlyFavs)}>♥ Favorites ({favIds.size})</button>
          {mineCount > 0 && <button className={`chip ${onlyMine ? 'on' : ''}`} onClick={() => setOnlyMine(!onlyMine)}>✎ Yours ({mineCount})</button>}
          {MEAL_TAGS.map(t => (
            <button key={t} className={`chip ${meal === t ? 'on' : ''}`} onClick={() => setMeal(meal === t ? undefined : t)}>{t[0].toUpperCase() + t.slice(1)}</button>
          ))}
        </div>
      </section>
      <p className="muted small">{list.length} {list.length === 1 ? 'recipe' : 'recipes'}</p>
      {onlyFavs && favIds.size === 0 && <p className="muted">Tap the heart on any recipe to keep it here.</p>}
      <section className="stack-sm">
        {list.map(r => <RecipeCard key={r.id} recipe={r} />)}
      </section>
    </>
  )
}

function RecipeCard({ recipe: r, match }: { recipe: Recipe; match?: RecipeMatch }) {
  return (
    <article className="card item-card">
      <div className="row spread nowrap">
        <Link to={`/nutrition/recipe/${r.id}`} className="grow">
          <h3>{r.title}</h3>
          <p className="muted small">
            {isMine(r) && '✎ Yours · '}{r.prep_minutes + r.cook_minutes} min{match ? ` · ${match.have} of ${match.total} on hand` : r.summary ? ` · ${r.summary}` : ''}
          </p>
        </Link>
        <FavoriteButton id={r.id} />
      </div>
      {match && match.missing.length === 0 && <p className="small ready">Ready to make now</p>}
      {match && match.missing.length > 0 && (
        <>
          <p className="small">Missing: {match.missing.map(i => i.item).join(', ')}</p>
          <button className="btn ghost" onClick={() => addMissingToList(match)}>Add missing to list</button>
        </>
      )}
    </article>
  )
}

/** The meal plan, plus hearted recipes ready to add to it. */
function MealPlan({ onList }: { onList: () => void }) {
  const plan = useLive<PlanItem[]>(() => db.plan.toArray(), [], [])
  const favs = useLive<Favorite[]>(() => db.favorites.toArray().then(f => f.sort((a, b) => b.addedAt - a.addedAt)), [], [])
  const getRecipe = useRecipeLookup()
  const planned = plan
    .map(p => ({ p, r: getRecipe(p.recipeId) }))
    .filter((x): x is { p: PlanItem; r: Recipe } => x.r?.type === 'recipe')
    .sort((a, b) => dayOrder(a.p.day) - dayOrder(b.p.day) || a.p.addedAt - b.p.addedAt)
  const hearted = favs.map(f => getRecipe(f.id)).filter((r): r is Recipe => r?.type === 'recipe')
  const made = async (p: PlanItem) => { await award('cook'); await db.plan.delete(p.id!) }
  return (
    <>
      <section className="card">
        <h2>Meal plan</h2>
        {planned.length === 0
          ? <p className="muted">Nothing planned yet. Add recipes from any recipe page, or from your favorites below.</p>
          : (
            <ul className="plan-list">
              {planned.map(({ p, r }) => (
                <li key={p.id} className="plan-row">
                  <select value={p.day ?? ''} onChange={e => db.plan.update(p.id!, { day: e.target.value || undefined })} aria-label={`Day for ${r.title}`}>
                    <option value="">Any day</option>
                    {DAYS.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
                  </select>
                  <Link to={`/nutrition/recipe/${r.id}`} className="grow">{r.title}</Link>
                  <button className="btn ghost small-btn" onClick={() => made(p)} title="Made it: +35 XP">Made it</button>
                  <button className="icon-btn" onClick={() => db.plan.delete(p.id!)} aria-label={`Remove ${r.title} from plan`}>✕</button>
                </li>
              ))}
            </ul>
          )}
        {planned.length > 0 && (
          <div className="stack-sm">
            <ListButton recipes={planned.map(x => x.r)} label="Add everything to shopping list" />
            <button className="link-btn small" onClick={onList}>Open shopping list →</button>
          </div>
        )}
      </section>
      <section className="card">
        <h2>♥ Favorites</h2>
        {hearted.length === 0
          ? <p className="muted">Tap the heart on any recipe and it will wait for you here.</p>
          : hearted.map(r => (
            <div key={r.id} className="row spread nowrap fav-row">
              <Link to={`/nutrition/recipe/${r.id}`} className="grow">{r.title}</Link>
              <PlanButton recipe={r} compact />
            </div>
          ))}
      </section>
    </>
  )
}

function ShoppingList() {
  const list = useLive<ListItem[]>(() => db.list.toArray(), [], [])
  const [text, setText] = useState('')
  const [note, setNote] = useState('')
  const [editing, setEditing] = useState<number | null>(null)
  const [removed, setRemoved] = useState<ListItem | null>(null)
  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    const r = await addListEntry(text)
    if (r.duplicate) setNote(`Already on your list: ${r.item}.`)
    else if (r.id) { setText(''); setNote(r.inKitchen ? `Added. Your kitchen has some ${r.item} too.` : ''); setRemoved(null) }
  }
  const remove = async (id: number) => {
    const item = await removeListItem(id)
    if (item) { setRemoved(item); setEditing(null); setNote('') }
  }
  // The Undo offer fades after a few seconds.
  useEffect(() => {
    if (!removed) return
    const t = setTimeout(() => setRemoved(null), 6000)
    return () => clearTimeout(t)
  }, [removed])
  const share = async () => {
    const text = SECTIONS.map(s => {
      const items = list.filter(i => i.section === s && !i.done)
      return items.length ? `${s.toUpperCase()}\n${items.map(i => `- ${i.item}${i.amount ? ` (${i.amount})` : ''}`).join('\n')}` : ''
    }).filter(Boolean).join('\n\n')
    if (navigator.share) await navigator.share({ title: 'Shopping list', text }).catch(() => {})
    else await navigator.clipboard.writeText(text)
  }
  return (
    <section className="card">
      <form className="row list-add" onSubmit={add}>
        <input value={text} onChange={e => { setText(e.target.value); setNote('') }} placeholder="Add an item, like 2 avocados" aria-label="Add an item to your list" enterKeyHint="done" />
        <button className="btn" disabled={!text.trim()}>Add</button>
      </form>
      {note && <p className="muted small" role="status">{note}</p>}
      {removed && (
        <div className="toast nutrition undo-toast" role="status" aria-live="polite">
          <span>Removed {removed.item}.</span>
          <button className="link-btn" onClick={async () => { await restoreListItem(removed); setRemoved(null) }}>Undo</button>
        </div>
      )}
      {!list.length && <p className="muted">Your list is empty. Type an item above, or add missing items from any recipe.</p>}
      {SECTIONS.map(s => {
        const items = list.filter(i => i.section === s)
        if (!items.length) return null
        return (
          <div key={s} className="list-section">
            <h3>{s}</h3>
            {items.map(i => editing === i.id
              ? <ListItemEditor key={i.id} item={i} onDone={() => setEditing(null)} onRemove={() => remove(i.id!)} />
              : (
                <div key={i.id} className={`check list-row ${i.done ? 'done' : ''}`}>
                  <input type="checkbox" checked={!!i.done} aria-label={`Got ${i.item}`} onChange={() => db.list.update(i.id!, { done: i.done ? 0 : 1 })} />
                  <button className="list-item-name" onClick={() => setEditing(i.id!)} aria-label={`Edit ${i.item}`}>
                    <span>{i.item}</span>
                    {i.amount && <span className="muted small"> · {i.amount}</span>}
                  </button>
                  <button className="icon-btn" onClick={() => remove(i.id!)} aria-label={`Remove ${i.item}`}>✕</button>
                </div>
              ))}
          </div>
        )
      })}
      {list.length > 0 && (
        <div className="row">
          <button className="btn" onClick={share}>Share list</button>
          <button className="btn ghost" onClick={() => db.list.where('done').equals(1).delete()}>Clear checked</button>
        </div>
      )}
    </section>
  )
}

function ListItemEditor({ item, onDone, onRemove }: { item: ListItem; onDone: () => void; onRemove: () => void }) {
  const [name, setName] = useState(item.item)
  const [amount, setAmount] = useState(item.amount)
  const [section, setSection] = useState<Section>(item.section)
  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    await updateListItem(item.id!, { item: name, amount, section })
    onDone()
  }
  return (
    <form className="list-edit" onSubmit={save}>
      <input value={name} onChange={e => setName(e.target.value)} aria-label="Item" autoFocus />
      <div className="row amount-row">
        <input value={amount} onChange={e => setAmount(e.target.value)} placeholder="Amount (optional)" aria-label="Amount" />
        <select value={section} onChange={e => setSection(e.target.value as Section)} aria-label="Store section">
          {SECTIONS.map(s => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>
      <div className="row">
        <button className="btn" disabled={!name.trim()}>Save</button>
        <button type="button" className="btn ghost" onClick={onDone}>Cancel</button>
        <button type="button" className="link-btn danger small" onClick={onRemove}>Remove</button>
      </div>
      {item.fromRecipe && <p className="muted small">From {item.fromRecipe}</p>}
    </form>
  )
}
