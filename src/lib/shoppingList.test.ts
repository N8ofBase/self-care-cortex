import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { recipes } from '../content'
import { db } from '../db'
import { addListEntry, addRecipesToList, removeListItem, restoreListItem, updateListItem } from './shopping'

beforeEach(async () => { await db.list.clear(); await db.pantry.clear() })

describe('editing the shopping list by hand', () => {
  it('adds, edits and removes items without touching recipe items', async () => {
    await addRecipesToList([recipes[0]])
    const fromRecipes = await db.list.count()
    const { id } = await addListEntry('2 rolls paper towels')
    expect(await db.list.count()).toBe(fromRecipes + 1)
    expect((await db.list.get(id!))?.fromRecipe).toBeUndefined()

    await updateListItem(id!, { item: 'paper towels', amount: '3', section: 'produce' })
    expect(await db.list.get(id!)).toMatchObject({ item: 'paper towels', amount: '3' })

    await updateListItem(id!, { item: '   ' })
    expect((await db.list.get(id!))?.item).toBe('paper towels')

    const gone = await removeListItem(id!)
    expect(await db.list.count()).toBe(fromRecipes)
    await restoreListItem(gone!)
    expect((await db.list.get(id!))?.item).toBe('paper towels')
    expect((await db.list.toArray()).filter(i => i.fromRecipe).length).toBe(fromRecipes)
  })
  it('does not add the same item twice', async () => {
    await addListEntry('oat milk')
    const again = await addListEntry('Oat Milk')
    expect(again.duplicate).toBe(true)
    expect(await db.list.count()).toBe(1)
  })
  it('lets recipes skip an item someone already typed', async () => {
    const first = recipes[0].ingredients[0]
    await addListEntry(first.item)
    const r = await addRecipesToList([recipes[0]])
    expect(r.alreadyListed).toBe(1)
  })
})

describe('checking the kitchen first', () => {
  it('skips recipe items the kitchen has and names them', async () => {
    const r = recipes[0]
    const have = r.ingredients.slice(0, 2).map(i => i.item)
    await db.pantry.bulkAdd(have.map(name => ({ name, addedAt: Date.now() })))
    const res = await addRecipesToList([r])
    const listed = (await db.list.toArray()).map(i => i.item)
    for (const h of have) expect(listed).not.toContain(h)
    expect(res.atHomeItems).toEqual(expect.arrayContaining(have))
  })
  it('still adds a typed item the kitchen has, and says so', async () => {
    await db.pantry.add({ name: 'oats', addedAt: Date.now() })
    const r = await addListEntry('rolled oats')
    expect(r.id).toBeDefined()
    expect(r.inKitchen).toBe(true)
  })
})
