import { useEffect, useState } from 'react'

/**
 * Bernilai false saat render server dan render hidrasi pertama, lalu true
 * setelah komponen terpasang di browser. Dipakai untuk menahan konten yang
 * bergantung pada localStorage (sesi pengguna) agar tidak memicu
 * hydration mismatch ketika data tersimpan baru dipulihkan.
 */
export function useMounted() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted
}
