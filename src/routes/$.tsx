import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowLeft, Compass } from 'lucide-react'
import { btnCls, btnGhostCls } from '@/components/ui'

export const Route = createFileRoute('/$')({
  head: () => ({ meta: [{ title: 'Halaman tidak ditemukan · Cryptonize' }] }),
  component: NotFoundPage,
})

function NotFoundPage() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-volt/10 text-volt">
        <Compass className="h-7 w-7" />
      </span>
      <p className="num mt-6 text-5xl font-semibold text-volt">404</p>
      <h1 className="mt-2 text-2xl font-semibold">Halaman tidak ditemukan</h1>
      <p className="mt-2 text-sm text-ink-400">
        Alamat yang kamu buka tidak tersedia atau sudah dipindahkan. Kembali ke halaman utama atau jelajahi pasar.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/" className={`${btnCls} inline-flex items-center gap-2`}>
          <ArrowLeft className="h-4 w-4" /> Beranda
        </Link>
        <Link to="/markets" className={btnGhostCls}>
          Lihat pasar
        </Link>
        <Link to="/materi" className={btnGhostCls}>
          Materi
        </Link>
      </div>
    </main>
  )
}
