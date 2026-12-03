import { db, type Favorite } from '../db'
import { useLive } from '../hooks/useLive'

/** A heart that saves an item (by content id) to favorites on this device. */
export default function FavoriteButton({ id }: { id: string }) {
  const fav = useLive<Favorite | undefined>(() => db.favorites.get(id), [id], undefined)
  const toggle = () => (fav ? db.favorites.delete(id) : db.favorites.put({ id, addedAt: Date.now() }))
  return (
    <button className={`fav ${fav ? 'on' : ''}`} onClick={toggle} aria-pressed={!!fav} aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}>
      {fav ? '♥' : '♡'}
    </button>
  )
}
