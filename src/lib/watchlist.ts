/**
 * Daftar pantau (favorit) yang dipakai bersama oleh halaman Pasar dan Trade.
 * Disimpan di localStorage supaya pilihan tetap ada setelah muat ulang.
 */
import { Store, useSelector } from '@tanstack/react-store'
import { useEffect } from 'react'
import { useMounted } from './hydration'

const KEY = 'cryptonize:watchlist:v1'
const DEFAULT = ['BTC', 'ETH', 'SOL']

export const watchlistStore = new Store<string[]>(DEFAULT)
let hydrated = false

export function hydrateWatchlist() {
  if (hydrated) return
  hydrated = true
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      if (Array.isArray(saved)) {
        watchlistStore.setState(() => saved.filter((s): s is string => typeof s === 'string'))
      }
    }
  } catch {
    // Penyimpanan rusak/diblokir: pakai daftar bawaan.
  }
  watchlistStore.subscribe(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(watchlistStore.state))
    } catch {
      // abaikan
    }
  })
}

export function useHydrateWatchlist() {
  useEffect(() => {
    hydrateWatchlist()
  }, [])
}

const EMPTY: string[] = []

/**
 * Daftar favorit. Selama hidrasi awal (belum terpasang di browser) hasilnya
 * kosong agar cocok dengan render server; setelah itu memakai data tersimpan.
 */
export function useWatchlist() {
  const mounted = useMounted()
  const list = useSelector(watchlistStore)
  return mounted ? list : EMPTY
}

export function toggleWatch(symbol: string) {
  watchlistStore.setState((prev) =>
    prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol],
  )
}
