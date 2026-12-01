import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { ArrowRight, Award, BookOpen, CheckCircle2, Sparkles, Target, Trophy } from 'lucide-react'
import { kuisBest, poinOf, progressOf, statsOf, useCurrentUser, useLearn } from '@/lib/learn'
import { useMounted } from '@/lib/hydration'
import { PageHeader, ProgressBar } from '@/components/ui'

export const Route = createFileRoute('/kuis/')({
  head: () => ({ meta: [{ title: 'Kuis Interaktif · Cryptonize' }] }),
  component: KuisListPage,
})

function KuisListPage() {
  const user = useCurrentUser()
  const kuis = useLearn((s) => s.kuis)
  const materi = useLearn((s) => s.materi)
  const progress = useLearn((s) => (user ? progressOf(s, user.id) : null))
  const stats = useLearn((s) => (user ? statsOf(s, user.id) : null))
  const poin = useLearn((s) => (user ? poinOf(progressOf(s, user.id)) : 0))
  const [topik, setTopik] = useState('Semua')
  const mounted = useMounted()

  const daftarTopik = ['Semua', ...new Set(materi.map((m) => m.topik))]
  const rows = kuis
    .map((k) => {
      const m = materi.find((x) => x.id === k.materiId)
      const best = progress ? kuisBest(progress, k.id) : 0
      const attempted = progress ? progress.kuis[k.id] !== undefined : false
      return { k, m, best, attempted, sempurna: k.soal.length > 0 && best >= k.soal.length }
    })
    .filter((r) => topik === 'Semua' || r.m?.topik === topik)

  if (!mounted || !user || !stats) return null

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader title="Kuis Interaktif" sub="Uji pemahamanmu setelah membaca materi. Setiap jawaban benar menambah poin peringkat." />
        <Link to="/leaderboard" className="inline-flex items-center gap-2 rounded-lg border border-ink-700 px-4 py-2 text-sm text-ink-300 hover:border-ink-600 hover:text-ink-100">
          <Trophy className="h-4 w-4 text-volt" /> Papan peringkat
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<Target className="h-4 w-4" />} label="Total kuis" value={String(stats.totalKuis)} />
        <Stat icon={<CheckCircle2 className="h-4 w-4" />} label="Sudah dikerjakan" value={`${stats.kuisDikerjakan}/${stats.totalKuis}`} />
        <Stat icon={<Award className="h-4 w-4" />} label="Skor sempurna" value={`${stats.kuisSempurna} kuis`} />
        <Stat icon={<Sparkles className="h-4 w-4" />} label="Poin kamu" value={`${poin} poin`} />
      </div>

      <section className="panel mt-4 flex flex-wrap items-center gap-4 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-volt/10 text-volt">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-medium">Progres belajar {stats.materiSelesai}/{stats.totalMateri} materi</p>
            <p className="text-xs text-ink-400">Rata-rata jawaban benar {stats.rataSkor}% dari {stats.totalSoal} soal.</p>
          </div>
        </div>
        <div className="min-w-[180px] flex-1">
          <ProgressBar value={stats.materiSelesai} max={stats.totalMateri} />
        </div>
        <Link to="/materi" className="text-sm text-volt hover:underline">
          Buka materi →
        </Link>
      </section>

      <div className="scroll-thin mt-6 flex gap-1 overflow-x-auto">
        {daftarTopik.map((t) => (
          <button
            key={t}
            onClick={() => setTopik(t)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm transition ${topik === t ? 'bg-volt font-semibold text-ink-950' : 'bg-ink-900 text-ink-300 hover:text-ink-100'}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map(({ k, m, best, attempted, sempurna }) => (
          <article key={k.id} className="panel flex flex-col p-5 transition hover:border-volt/50">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-ink-800 px-2.5 py-0.5 text-[11px] text-ink-300">{m?.topik ?? 'Umum'}</span>
              {sempurna ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-bull/10 px-2 py-0.5 text-[11px] font-medium text-bull">
                  <Award className="h-3 w-3" /> Sempurna
                </span>
              ) : attempted ? (
                <span className="rounded-full bg-volt/10 px-2 py-0.5 text-[11px] font-medium text-volt">Sudah dikerjakan</span>
              ) : (
                <span className="rounded-full bg-ink-800 px-2 py-0.5 text-[11px] text-ink-400">Belum dikerjakan</span>
              )}
            </div>
            <h3 className="mt-3 font-semibold leading-snug">{k.judul}</h3>
            <p className="mt-1 text-xs text-ink-400">Materi: {m?.judul ?? '-'}</p>
            <p className="num mt-1 text-xs text-ink-400">{k.soal.length} soal</p>

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="text-ink-400">Skor terbaik</span>
                <span className="num text-ink-100">{best}/{k.soal.length}</span>
              </div>
              <ProgressBar value={best} max={Math.max(k.soal.length, 1)} />
            </div>

            <Link
              to="/kuis/$id"
              params={{ id: k.id }}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg border border-ink-700 px-3 py-2 text-sm font-medium text-ink-100 transition hover:border-volt hover:text-volt"
            >
              {attempted ? 'Ulangi kuis' : 'Mulai kuis'} <ArrowRight className="h-4 w-4" />
            </Link>
          </article>
        ))}
      </div>

      {!rows.length && (
        <div className="panel mt-4 p-10 text-center text-sm text-ink-400">
          Belum ada kuis pada topik ini. Coba pilih topik lain atau buka halaman materi.
        </div>
      )}
    </main>
  )
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="panel p-4">
      <div className="flex items-center gap-2 text-xs text-ink-400">
        <span className="text-volt">{icon}</span>
        {label}
      </div>
      <div className="num mt-1 text-xl font-semibold">{value}</div>
    </div>
  )
}
