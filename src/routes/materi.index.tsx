import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, Brain, CheckCircle2, Trophy } from 'lucide-react'
import { kuisBest, progressOf, statsOf, useCurrentUser, useLearn } from '@/lib/learn'
import { useMounted } from '@/lib/hydration'
import { PageHeader, ProgressBar } from '@/components/ui'

export const Route = createFileRoute('/materi/')({
  head: () => ({ meta: [{ title: 'Materi Edukasi · Cryptonize' }] }),
  component: MateriListPage,
})

function MateriListPage() {
  const user = useCurrentUser()
  const materi = useLearn((s) => s.materi)
  const kuis = useLearn((s) => s.kuis)
  const progress = useLearn((s) => (user ? progressOf(s, user.id) : null))
  const stats = useLearn((s) => (user ? statsOf(s, user.id) : null))
  const topik = [...new Set(materi.map((m) => m.topik))]
  const mounted = useMounted()

  if (!mounted) return null

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title="Materi Edukasi Aset Kripto" sub="Pelajari konsep dasarnya, selesaikan modul, lalu uji dengan kuis." />
        <Link to="/kuis" className="inline-flex items-center gap-2 rounded-lg border border-ink-700 px-4 py-2 text-sm text-ink-300 hover:border-ink-600 hover:text-ink-100">
          <Brain className="h-4 w-4 text-volt" /> Daftar kuis
        </Link>
      </div>

      {stats && (
        <div className="mb-8 grid gap-3 sm:grid-cols-3">
          <div className="panel p-4">
            <div className="text-xs text-ink-400">Materi selesai</div>
            <div className="num mt-1 text-xl font-semibold">{stats.materiSelesai}/{stats.totalMateri}</div>
          </div>
          <div className="panel p-4">
            <div className="text-xs text-ink-400">Kuis dikerjakan</div>
            <div className="num mt-1 text-xl font-semibold">{stats.kuisDikerjakan}/{stats.totalKuis}</div>
          </div>
          <div className="panel p-4">
            <div className="text-xs text-ink-400">Rata-rata skor kuis</div>
            <div className="num mt-1 text-xl font-semibold">{stats.rataSkor}%</div>
          </div>
        </div>
      )}

      {topik.map((t) => (
        <section key={t} className="mb-8">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-ink-400">{t}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {materi
              .filter((m) => m.topik === t)
              .map((m) => {
                const n = progress?.bagian[m.id]?.length ?? 0
                const selesai = n >= m.bagian.length
                const k = kuis.find((x) => x.materiId === m.id)
                const best = progress && k ? kuisBest(progress, k.id) : 0
                return (
                  <Link key={m.id} to="/materi/$id" params={{ id: m.id }} className="panel block space-y-3 p-5 transition hover:border-volt/60">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-ink-100">{m.judul}</h3>
                      {selesai && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-bull">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Selesai
                        </span>
                      )}
                    </div>
                    <p className="num text-xs text-ink-400">
                      {n}/{m.bagian.length} bagian selesai
                    </p>
                    <ProgressBar value={n} max={m.bagian.length} />
                    {k && (
                      <p className="num flex items-center gap-1 text-xs text-ink-400">
                        <Trophy className="h-3 w-3 text-volt" /> Skor kuis {best}/{k.soal.length}
                      </p>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-volt">
                      Buka materi <ArrowRight className="h-3 w-3" />
                    </span>
                  </Link>
                )
              })}
          </div>
        </section>
      ))}
      {!materi.length && <p className="text-ink-400">Belum ada materi.</p>}
    </main>
  )
}
