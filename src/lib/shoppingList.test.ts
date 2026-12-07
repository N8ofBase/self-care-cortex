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
