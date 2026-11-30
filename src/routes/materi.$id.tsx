import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, BookOpen, CheckCircle2, Trophy } from 'lucide-react'
import { kuisBest, markBagian, progressOf, useCurrentUser, useLearn } from '@/lib/learn'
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
  const lengkap = done.length >= materi.bagian.length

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
          <p className="text-sm text-ink-400">Topik: {materi.topik}</p>
        </div>
        <span className="rounded-full bg-ink-800 px-3 py-1 text-xs text-ink-300">
          {done.length}/{materi.bagian.length} bagian selesai
        </span>
      </div>

      <div className="mt-4">
        <ProgressBar value={done.length} max={materi.bagian.length} />
      </div>

      <div className="mt-6 space-y-4">
        {materi.bagian.map((b, i) => {
          const selesai = done.includes(i)
          return (
            <section key={i} className={`panel p-5 ${selesai ? 'border-bull/50' : ''}`}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <h2 className="font-semibold">
                  {i + 1}. {b.judul}
                </h2>
                {selesai && <span className="inline-flex items-center gap-1 text-xs font-semibold text-bull"><CheckCircle2 className="h-3.5 w-3.5" /> Selesai</span>}
              </div>
              <p className="text-sm leading-relaxed text-ink-300">{b.isi}</p>
              {!selesai && user && (
                <button onClick={() => onDone(i)} className={`${btnCls} mt-4`}>
                  Tandai selesai (+10 poin)
                </button>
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

      <div className="mt-6 flex flex-wrap justify-between gap-3">
        <Link to="/kuis" className={btnGhostCls}>
          Daftar kuis
        </Link>
        {berikutnya ? (
          <Link to="/materi/$id" params={{ id: berikutnya.id }} className={`${btnGhostCls} inline-flex items-center gap-1`}>
            Materi berikutnya: {berikutnya.judul} <ArrowRight className="h-3.5 w-3.5" />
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
