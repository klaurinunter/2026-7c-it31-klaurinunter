import { useEffect, useState } from 'preact/hooks'
import type { Item } from '../shared/schemas'
import { api } from './api'

export function App() {
  const [items, setItems] = useState<Item[]>([])
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Klassisch')
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .list()
      .then(setItems)
      .catch((e: Error) => setError(e.message))
  }, [])

  async function add(e: Event) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Bitte gib einen Titel für dein Matcha-Rezept ein.')
      return
    }

    try {
      setError('')
      await api.create({ title: title.trim(), category, note: '', rating: 3 })
      setTitle('')
      setItems(await api.list())
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function toggleDone(item: Item) {
    try {
      setError('')
      await api.update(item.id, { done: !item.done })
      setItems(await api.list())
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function remove(id: number) {
    try {
      setError('')
      await api.remove(id)
      setItems(await api.list())
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <main class="mx-auto min-h-screen max-w-2xl p-4 sm:p-6">
      <header class="mb-6 rounded-2xl bg-brand p-6 text-white shadow-lg shadow-brand/20">
        <p class="mb-1 text-sm font-semibold uppercase tracking-widest text-green-100">Dein tägliches Ritual</p>
        <h1 class="text-3xl font-bold">Meine Matcha-Welt 🍵</h1>
        <p class="mt-2 text-green-50">Entdecke Matcha klassisch, cremig oder eiskalt.</p>
      </header>

      {error && (
        <p role="alert" class="mb-4 rounded-lg border border-red-200 bg-red-100 p-3 text-red-800">
          {error}
        </p>
      )}

      <form onSubmit={add} class="mb-6 flex flex-col gap-2 sm:flex-row">
        <input
          class="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          value={title}
          onInput={(e) => setTitle((e.target as HTMLInputElement).value)}
          placeholder="Titel, z. B. Iced Matcha Latte"
          required
        />
        <select
          class="rounded-lg border border-slate-300 bg-white p-3 outline-none focus:border-brand"
          value={category}
          onChange={(e) => setCategory((e.target as HTMLSelectElement).value)}
          aria-label="Kategorie"
        >
          <option>Klassisch</option>
          <option>Cremig</option>
          <option>Eiskalt</option>
          <option>Dessert</option>
        </select>
        <button class="rounded-lg bg-brand px-5 py-3 font-semibold text-white transition hover:bg-brand-dark">
          Hinzufügen
        </button>
      </form>

      {items.length === 0 ? (
        <p class="rounded-lg border border-dashed border-slate-300 p-8 text-center text-slate-500">
          Noch keine Matcha-Rezepte – füge dein erstes hinzu.
        </p>
      ) : (
        <ul class="space-y-3">
          {items.map((item) => (
            <li key={item.id} class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => toggleDone(item)}
                class="h-5 w-5 accent-brand"
                aria-label={`„${item.title}“ als erledigt markieren`}
              />
              <div class="min-w-0 flex-1">
                <span class="text-xs font-bold uppercase tracking-wide text-brand">{item.category}</span>
                <h2 class={`font-semibold ${item.done ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                  {item.title}
                </h2>
                {item.note && <p class="text-sm text-slate-600">{item.note}</p>}
              </div>
              <button
                type="button"
                onClick={() => remove(item.id)}
                class="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                aria-label={`„${item.title}“ löschen`}
              >
                Löschen
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
