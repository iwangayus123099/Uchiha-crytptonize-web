import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, RotateCcw, Trophy } from 'lucide-react'
import { kuisBest, markBagian, progressOf, unmarkBagian, useCurrentUser, useLearn } from '@/lib/learn'
import { useMounted } from '@/lib/hydration'
import { toast } from '@/lib/store'
import { ProgressBar, btnCls, btnGhostCls } from '@/components/ui'

export const Route = createFileRoute('/materi/$id')({
  head: () => ({ meta: [{ title: 'Modul · Cryptonize' }] }),
  component: MateriDetailPage,
})

function MateriDetailPage() {
  const { id } = Route.useParams()
  const user = useCurrentUser()
  const semua = useLearn((s) => s.materi)
  const materi = useLearn((s) => s.materi.find((m) => m.id === id))
  const kuis = useLearn((s) => s.kuis.find((k) => k.materiId === id))
  const done = useLearn((s) => (user ? progressOf(s, user.id).bagian[id] ?? [] : []))
  const best = useLearn((s) => (user && kuis ? kuisBest(progressOf(s, user.id), kuis.id) : 0))
  const mounted = useMounted()

  if (!mounted) return null

  if (!materi) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-ink-400">Materi tidak ditemukan.</p>
        <Link to="/materi" className="text-volt hover:underline">
          ← Kembali ke materi
        </Link>
      </main>
    )
  }

  const index = semua.findIndex((m) => m.id === id)
  const berikutnya = index >= 0 ? semua[index + 1] : undefined
  const sebelumnya = index > 0 ? semua[index - 1] : undefined
  const lengkap = done.length >= materi.bagian.length
  const kata = materi.bagian.reduce((t, b) => t + b.isi.trim().split(/\s+/).filter(Boolean).length, 0)
  const menit = Math.max(1, Math.round(kata / 200))

  const onDone = (i: number) => {
    markBagian(id, i)
    toast('Bagian selesai (+10 poin)', 'success')
  }

  const onDoneAll = () => {
    materi.bagian.forEach((_, i) => markBagian(id, i))
    toast('Semua bagian ditandai selesai (+10 poin per bagian)', 'success')
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link to="/materi" className="text-sm text-ink-400 hover:text-ink-100">
        ← Kembali ke materi
      </Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{materi.judul}</h1>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-400">
            <span>Topik: {materi.topik}</span>
            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> ±{menit} menit baca</span>
            <span className="num">{kata} kata</span>
          </p>
        </div>
        <span className="rounded-full bg-ink-800 px-3 py-1 text-xs text-ink-300">
          {done.length}/{materi.bagian.length} bagian selesai
        </span>
      </div>

      <div className="mt-4">
        <ProgressBar value={done.length} max={materi.bagian.length} />
      </div>

      <nav className="panel mt-4 p-3" aria-label="Daftar isi">
        <div className="mb-2 text-xs font-medium text-ink-400">Daftar isi</div>
        <ol className="grid gap-1 sm:grid-cols-2">
          {materi.bagian.map((b, i) => {
            const selesai = done.includes(i)
            return (
              <li key={i}>
                <a href={`#bagian-${i}`} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-ink-300 hover:bg-ink-850 hover:text-ink-100">
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${selesai ? 'bg-bull/15 text-bull' : 'bg-ink-800 text-ink-400'}`}>
                    {selesai ? <CheckCircle2 className="h-3 w-3" /> : i + 1}
                  </span>
                  <span className="truncate">{b.judul}</span>
                </a>
              </li>
            )
          })}
        </ol>
      </nav>

      <div className="mt-6 space-y-4">
        {materi.bagian.map((b, i) => {
          const selesai = done.includes(i)
          return (
            <section key={i} id={`bagian-${i}`} className={`panel scroll-mt-20 p-5 ${selesai ? 'border-bull/50' : ''}`}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <h2 className="font-semibold">
                  {i + 1}. {b.judul}
                </h2>
                {selesai && <span className="inline-flex items-center gap-1 text-xs font-semibold text-bull"><CheckCircle2 className="h-3.5 w-3.5" /> Selesai</span>}
              </div>
              <p className="text-sm leading-relaxed text-ink-300">{b.isi}</p>
              {user && (
                <div className="mt-4">
                  {selesai ? (
                    <button
                      onClick={() => {
                        unmarkBagian(id, i)
                        toast('Tanda selesai dibatalkan.', 'info')
                      }}
                      className={`${btnGhostCls} inline-flex items-center gap-1.5`}
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Tandai belum selesai
                    </button>
                  ) : (
                    <button onClick={() => onDone(i)} className={btnCls}>
                      Tandai selesai (+10 poin)
                    </button>
                  )}
                </div>
              )}
            </section>
          )
        })}
      </div>

      {user && !lengkap && (
        <button onClick={onDoneAll} className={`${btnGhostCls} mt-4`}>
          Tandai semua bagian selesai
        </button>
      )}

      <div className="panel mt-6 flex flex-wrap items-center gap-4 p-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-volt/10 text-volt">
          {kuis ? <Trophy className="h-5 w-5" /> : <BookOpen className="h-5 w-5" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium">{kuis ? 'Uji pemahamanmu dengan kuis' : 'Belum ada kuis untuk materi ini'}</p>
          <p className="num text-xs text-ink-400">
            {kuis ? `${kuis.soal.length} soal · Skor terbaik ${best}/${kuis.soal.length}` : 'Silakan lanjut ke materi berikutnya.'}
          </p>
        </div>
        {kuis && (
          <Link to="/kuis/$id" params={{ id: kuis.id }} className={`${btnCls} inline-flex items-center gap-2`}>
            {lengkap ? 'Kerjakan kuis' : 'Coba kuis'} <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        {sebelumnya ? (
          <Link to="/materi/$id" params={{ id: sebelumnya.id }} className={`${btnGhostCls} inline-flex items-center gap-1`}>
            <ArrowLeft className="h-3.5 w-3.5" /> {sebelumnya.judul}
          </Link>
        ) : (
          <Link to="/materi" className={btnGhostCls}>
            ← Semua materi
          </Link>
        )}
        {berikutnya ? (
          <Link to="/materi/$id" params={{ id: berikutnya.id }} className={`${btnGhostCls} inline-flex items-center gap-1`}>
            {berikutnya.judul} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <Link to="/kuis" className={`${btnGhostCls} inline-flex items-center gap-1`}>
            Selesai, lanjut ke kuis <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </main>
  )
}
