'use client'

import { useCallback, useEffect, useState } from "react"

const KEY = "gsap-lib-favorites"
const EVENT = "gsap-favorites-change"

function read(): Set<string> {
  if (typeof window === "undefined") return new Set()
  try {
    const raw = localStorage.getItem(KEY)
    return new Set<string>(raw ? JSON.parse(raw) : [])
  } catch {
    return new Set()
  }
}

function write(next: Set<string>) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...next]))
  } catch {
    /* ignore quota / privacy errors */
  }
  window.dispatchEvent(new Event(EVENT))
}

/**
 * Favorites store backed by localStorage, kept in sync across components and
 * tabs via a custom event + the `storage` event. Returns a stable API.
 */
export function useFavorites() {
  const [favs, setFavs] = useState<Set<string>>(() => read())

  useEffect(() => {
    const sync = () => setFavs(read())
    window.addEventListener(EVENT, sync)
    window.addEventListener("storage", sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener("storage", sync)
    }
  }, [])

  const toggle = useCallback((id: string) => {
    const current = read()
    const next = new Set(current)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    write(next)
  }, [])

  const has = useCallback((id: string) => favs.has(id), [favs])

  return { favorites: favs, has, toggle, count: favs.size }
}
