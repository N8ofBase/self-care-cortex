import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { db } from '../db'
import { MEALS, draftToRecipe, emptyDraft, newRecipeId, recipeToDraft, saveMyRecipe, splitPastedRecipe, type RecipeDraft } from '../lib/myRecipes'
import { canImport, importRecipe } from '../lib/importRecipe'

/** Write a recipe, bring one in from a link, or paste one. Saved on this device. */
export default function RecipeEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const [d, setD] = useState<RecipeDraft>(emptyDraft)
  const [addedAt, setAddedAt] = useState<number>()
  const [link, setLink] = useState('')
  const [paste, setPaste] = useState('')
  const [showPaste, setShowPaste] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ ok: boolean; text: string }>()

  useEffect(() => {
    if (!id) return
    db.myRecipes.get(id).then(r => { if (r) { setD(recipeToDraft(r)); setAddedAt(r.addedAt) } })
  }, [id])

  const set = <K extends keyof RecipeDraft>(k: K, v: RecipeDraft[K]) => setD(cur => ({ ...cur, [k]: v }))
  const num = (k: 'servings' | 'prep_minutes' | 'cook_minutes') => (e: React.ChangeEvent<HTMLInputElement>) => set(k, Number(e.target.value))

  const doImport = async () => {
    if (!link.trim()) return
    setBusy(true); setNote(undefined)
    try {
      const found = await importRecipe(link)
      setD(cur => ({ ...cur, ...found }))
      setNote({ ok: true, text: 'Found it. Look it over and change anything you like before saving.' })
    } catch (e) {
      setNote({ ok: false, text: (e as Error).message }); setShowPaste(true)
    } finally { setBusy(false) }
  }

  const usePaste = () => {
    const p = splitPastedRecipe(paste)
    setD(cur => ({ ...cur, title: cur.title || p.title || '', ingredients: p.ingredients || cur.ingredients, steps: p.steps || cur.steps }))
    setNote({ ok: true, text: p.ingredients ? 'Sorted into ingredients and steps. Check them over below.' : 'Added as steps. Move the ingredient lines up into Ingredients.' })
  }

  const canSave = d.title.trim() && (d.ingredients.trim() || d.steps.trim())
  const save = async () => {
    const rid = id ?? newRecipeId(d.title)
    await saveMyRecipe(draftToRecipe(d, rid, addedAt))
    nav(`/nutrition/recipe/${rid}`, { replace: true })
  }

  return (
    <article className="stack">
      <Link to={id ? `/nutrition/recipe/${id}` : '/nutrition'} className="back">← {id ? 'Recipe' : 'Nutrition'}</Link>
      <h1>{id ? 'Edit your recipe' : 'Add a recipe'}</h1>
      {!id && <p className="muted">Write down a family favorite, or bring one in from anywhere. It stays on this device and works with your favorites, meal plan and shopping list.</p>}

      {!id && (
        <section className="card stack-sm">
          {canImport() && (
            <>
              <label className="stack-sm small" htmlFor="rec-link"><strong>Import from a link</strong></label>
              <div className="row nowrap">
                <input id="rec-link" type="url" inputMode="url" placeholder="Paste a recipe page link" value={link}
                  onChange={e => setLink(e.target.value)} onKeyDown={e => e.key === 'Enter' && doImport()} className="grow" />
                <button className="btn" onClick={doImport} disabled={busy || !link.trim()}>{busy ? 'Looking…' : 'Import'}</button>
              </div>
            </>
          )}
          {!showPaste
            ? <button className="link-btn small" onClick={() => setShowPaste(true)}>{canImport() ? 'Or paste the recipe text' : 'Paste a recipe from anywhere'}</button>
            : (
              <>
                <label className="small" htmlFor="rec-paste"><strong>Paste the recipe</strong> <span className="muted">(we’ll sort it at the “Ingredients” and “Instructions” headings)</span></label>
                <textarea id="rec-paste" rows={6} value={paste} onChange={e => setPaste(e.target.value)} placeholder={'Ingredients\n1 cup rolled oats\n…\nInstructions\nStir together…'} />
                <button className="btn ghost" onClick={usePaste} disabled={!paste.trim()}>Sort it into the form</button>
              </>
            )}
          {note && <p className={`small ${note.ok ? 'ready' : ''}`} role="status">{note.text}</p>}
        </section>
      )}

      <section className="card stack-sm recipe-form">
        <label>Name<input value={d.title} onChange={e => set('title', e.target.value)} placeholder="Grandma’s lentil soup" /></label>
        <label>A line about it <span className="muted small">(optional)</span><input value={d.summary} onChange={e => set('summary', e.target.value)} placeholder="Warm, simple, and good the next day too." /></label>
        <div className="stack-sm small">Meal
          <div className="chips" role="radiogroup" aria-label="Meal">
            {MEALS.map(m => <button key={m} role="radio" aria-checked={d.meal === m} className={`chip ${d.meal === m ? 'on' : ''}`} onClick={() => set('meal', m)}>{m[0].toUpperCase() + m.slice(1)}</button>)}
          </div>
        </div>
        <div className="row three">
          <label>Serves<input type="number" min={1} inputMode="numeric" value={d.servings} onChange={num('servings')} /></label>
          <label>Prep min<input type="number" min={0} inputMode="numeric" value={d.prep_minutes} onChange={num('prep_minutes')} /></label>
          <label>Cook min<input type="number" min={0} inputMode="numeric" value={d.cook_minutes} onChange={num('cook_minutes')} /></label>
        </div>
        <label>Ingredients <span className="muted small">(one per line, like “1 cup rolled oats”)</span>
          <textarea rows={7} value={d.ingredients} onChange={e => set('ingredients', e.target.value)} placeholder={'1 cup red lentils\n1 onion, chopped\n4 cups broth\nSalt'} />
        </label>
        <label>Steps <span className="muted small">(one per line)</span>
          <textarea rows={7} value={d.steps} onChange={e => set('steps', e.target.value)} placeholder={'Soften the onion in a little oil.\nAdd lentils and broth; simmer 20 minutes.'} />
        </label>
        <label>Notes <span className="muted small">(optional)</span>
          <textarea rows={3} value={d.notes} onChange={e => set('notes', e.target.value)} placeholder="Swaps, memories, what goes well with it…" />
        </label>
      </section>
      <button className="btn wide" onClick={save} disabled={!canSave}>{id ? 'Save changes' : 'Save recipe'}</button>
      {!canSave && <p className="muted small center">Give it a name and at least an ingredient or a step.</p>}
    </article>
  )
}
