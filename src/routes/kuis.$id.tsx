import { Link, createFileRoute } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Award, CheckCircle2, ClipboardCheck, Clock, RotateCcw, Trophy, XCircle } from 'lucide-react'
import { kuisBest, poinOf, progressOf, submitKuis, useCurrentUser, useLearn } from '@/lib/learn'
import { useMounted } from '@/lib/hydration'
import { toast } from '@/lib/store'
import { ProgressBar, btnCls, btnGhostCls } from '@/components/ui'

export const Route = createFileRoute('/kuis/$id')({
  head: () => ({ meta: [{ title: 'Kuis · Cryptonize' }] }),
  component: KuisPage,
})

type Hasil = { benar: number; total: number; skor: number }

function KuisPage() {
  const { id } = Route.useParams()
  const user = useCurrentUser()
  const kuis = useLearn((s) => s.kuis.find((k) => k.id === id))
  const poin = useLearn((s) => (user ? poinOf(progressOf(s, user.id)) : 0))
  const best = useLearn((s) => (user && kuis ? kuisBest(progressOf(s, user.id), kuis.id) : 0))
  const [jawaban, setJawaban] = useState<Record<number, number>>({})
  const [hasil, setHasil] = useState<Hasil | null>(null)
  const [review, setReview] = useState(false)
  const [durasi, setDurasi] = useState(0)
  const [error, setError] = useState('')
  const startedAt = useRef(Date.now())
  const soalRefs = useRef<Array<HTMLFieldSetElement | null>>([])
  const mounted = useMounted()

  if (!mounted) return null

  if (!kuis) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-ink-400">Kuis tidak ditemukan.</p>
        <Link to="/kuis" className="text-volt hover:underline">
          ← Kembali ke daftar kuis
        </Link>
      </main>
    )
  }

  const terjawab = Object.keys(jawaban).length

  const onSubmit = () => {
    if (kuis.soal.some((_, i) => jawaban[i] === undefined)) return setError('Jawab semua soal terlebih dahulu.')
    setDurasi(Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)))
    const res = submitKuis(kuis, kuis.soal.map((_, i) => jawaban[i]))
    if (!res.ok) return setError(res.error)
    setError('')
    setReview(false)
    setHasil(res.data)
    toast(`Skor kamu ${res.data.skor}`, 'success')
  }

  const onTinjau = () => {
    if (kuis.soal.some((_, i) => jawaban[i] === undefined)) return setError('Masih ada soal yang belum dijawab.')
    setError('')
    setReview(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const ulangi = () => {
    setHasil(null)
    setJawaban({})
    setReview(false)
    setDurasi(0)
    setError('')
    startedAt.current = Date.now()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/kuis" className="text-sm text-ink-400 hover:text-ink-100">
          ← Kembali ke daftar kuis
        </Link>
        <Link to="/leaderboard" className="inline-flex items-center gap-1.5 text-sm text-ink-400 hover:text-ink-100">
          <Trophy className="h-4 w-4 text-volt" /> Papan peringkat
        </Link>
      </div>
      <h1 className="mt-3 text-2xl font-semibold">{kuis.judul}</h1>
      <p className="num mb-6 text-sm text-ink-400">
        {kuis.soal.length} soal · Skor terbaik {best}/{kuis.soal.length} · Poin kamu {poin}
      </p>

      {!user && <p className="text-sm text-bear">Masuk terlebih dahulu agar skor dan poin tersimpan.</p>}

      {!kuis.soal.length ? (
        <section className="panel p-8 text-center">
          <p className="text-sm text-ink-300">Kuis ini belum memiliki soal. Silakan cek kembali nanti.</p>
          <Link to="/kuis" className={`${btnCls} mt-4 inline-block`}>
            Lihat kuis lain
          </Link>
        </section>
      ) : hasil ? (
        <section className="space-y-4">
          <div className="panel p-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-volt/10 text-volt">
              <Award className="h-8 w-8" />
            </div>
            <div className="num mt-3 text-5xl font-semibold text-volt">{hasil.skor}</div>
            <p className="mt-1 text-sm text-ink-300">
              Benar {hasil.benar} dari {hasil.total} soal
            </p>
            <p className="num mt-1 inline-flex items-center gap-1 text-xs text-ink-400">
              <Clock className="h-3.5 w-3.5" /> Selesai dalam {Math.floor(durasi / 60)}m {durasi % 60}s
            </p>
            <p className="mt-3 text-sm text-ink-400">
              {hasil.skor >= 80
                ? 'Luar biasa! Pemahamanmu sudah sangat baik.'
                : hasil.skor >= 50
                  ? 'Bagus! Pelajari kembali jawaban yang masih salah agar makin mantap.'
                  : 'Terus semangat. Baca ulang materinya lalu coba kuis ini lagi.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button onClick={ulangi} className={`${btnCls} inline-flex items-center gap-2`}>
                <RotateCcw className="h-4 w-4" /> Ulangi kuis
              </button>
              <Link to="/kuis" className={btnGhostCls}>
                Daftar kuis
              </Link>
              <Link to="/materi" className={btnGhostCls}>
                Kembali ke materi
              </Link>
            </div>
          </div>

          <div className="panel p-5">
            <h2 className="mb-4 font-semibold">Pembahasan jawaban</h2>
            <ul className="space-y-4">
              {kuis.soal.map((s, i) => {
                const dipilih = jawaban[i]
                const benar = dipilih === s.jawaban
                return (
                  <li key={i} className="rounded-lg border border-ink-700/70 p-4">
                    <div className="flex items-start gap-2">
                      {benar ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-bull" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-bear" />
                      )}
                      <p className="text-sm font-medium">
                        {i + 1}. {s.pertanyaan}
                      </p>
                    </div>
                    <div className="mt-2 space-y-1 pl-6 text-sm">
                      <p className={benar ? 'text-bull' : 'text-bear'}>
                        Jawabanmu: {s.pilihan[dipilih] ?? '-'}
                      </p>
                      {!benar && <p className="text-bull">Jawaban benar: {s.pilihan[s.jawaban]}</p>}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      ) : review ? (
        <section className="space-y-4">
          <div className="panel p-5">
            <h2 className="inline-flex items-center gap-2 font-semibold">
              <ClipboardCheck className="h-4 w-4 text-volt" /> Tinjau jawaban
            </h2>
            <p className="mt-1 text-sm text-ink-400">Periksa pilihanmu sebelum mengirim. Kamu masih bisa kembali mengubah jawaban.</p>
            <ol className="mt-4 space-y-3">
              {kuis.soal.map((s, i) => (
                <li key={i} className="rounded-lg border border-ink-700/70 p-3">
                  <p className="text-sm font-medium">
                    {i + 1}. {s.pertanyaan}
                  </p>
                  <p className="mt-1 text-sm text-volt">Pilihan: {s.pilihan[jawaban[i]] ?? '-'}</p>
                </li>
              ))}
            </ol>
          </div>
          {error && <p className="text-sm text-bear">{error}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={onSubmit} disabled={!user} className={`${btnCls} inline-flex items-center gap-2`}>
              Kirim jawaban <ArrowRight className="h-4 w-4" />
            </button>
            <button onClick={() => setReview(false)} className={`${btnGhostCls} inline-flex items-center gap-2`}>
              <ArrowLeft className="h-4 w-4" /> Ubah jawaban
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-4">
          <div className="panel p-4">
            <div className="mb-2 flex items-center justify-between text-xs text-ink-400">
              <span>Progres menjawab</span>
              <span className="num">{terjawab}/{kuis.soal.length}</span>
            </div>
            <ProgressBar value={terjawab} max={kuis.soal.length} />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {kuis.soal.map((_, i) => (
                <button
                  key={i}
                  onClick={() => soalRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
                  aria-label={`Ke soal ${i + 1}`}
                  className={`num flex h-7 w-7 items-center justify-center rounded-md text-xs font-semibold transition ${
                    jawaban[i] !== undefined
                      ? 'bg-volt text-ink-950'
                      : 'border border-ink-700 bg-ink-850 text-ink-400 hover:border-ink-500'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          {kuis.soal.map((s, i) => (
            <fieldset key={i} ref={(el) => { soalRefs.current[i] = el }} className="panel scroll-mt-20 p-5">
              <legend className="mb-3 font-semibold">
                {i + 1}. {s.pertanyaan}
              </legend>
              <div className="space-y-2">
                {s.pilihan.map((p, j) => (
                  <label
                    key={j}
                    className={`flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm transition ${
                      jawaban[i] === j ? 'border-volt bg-volt/5' : 'border-ink-700 hover:border-ink-600'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`q${i}`}
                      checked={jawaban[i] === j}
                      onChange={() => setJawaban((prev) => ({ ...prev, [i]: j }))}
                      className="accent-volt"
                    />
                    <span className="num w-4 text-xs text-ink-400">{String.fromCharCode(65 + j)}</span>
                    {p}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {error && <p className="text-sm text-bear">{error}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={onTinjau} disabled={!user} className={`${btnCls} inline-flex items-center gap-2`}>
              Tinjau jawaban <ArrowRight className="h-4 w-4" />
            </button>
            <Link to="/kuis" className={btnGhostCls}>
              Batal
            </Link>
          </div>
        </div>
      )}
    </main>
  )
}
