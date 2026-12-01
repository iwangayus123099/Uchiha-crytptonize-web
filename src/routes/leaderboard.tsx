import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Award, Crown, Medal, Search, Trophy } from 'lucide-react'
import { poinOf, useCurrentUser, useLearn, type Progress } from '@/lib/learn'
import { useMounted } from '@/lib/hydration'
import { PageHeader } from '@/components/ui'

const EMPTY: Progress = { bagian: {}, kuis: {} }

export const Route = createFileRoute('/leaderboard')({
  head: () => ({ meta: [{ title: 'Peringkat · Cryptonize' }] }),
  component: LeaderboardPage,
})

function badgeOf(poin: number) {
  if (poin >= 1000) return { label: 'Diamond', cls: 'bg-cyan-400/10 text-cyan-300' }
  if (poin >= 500) return { label: 'Platinum', cls: 'bg-violet-400/10 text-violet-300' }
  if (poin >= 250) return { label: 'Gold', cls: 'bg-amber-400/10 text-amber-300' }
  if (poin >= 100) return { label: 'Silver', cls: 'bg-slate-300/10 text-slate-200' }
  return { label: 'Bronze', cls: 'bg-orange-400/10 text-orange-300' }
}

function LeaderboardPage() {
  const me = useCurrentUser()
  const users = useLearn((s) => s.users)
  const progressMap = useLearn((s) => s.progress)
  const [q, setQ] = useState('')
  const rows = users
    .filter((u) => u.role === 'user')
    .map((u) => {
      const p = progressMap[u.id] ?? EMPTY
      const bagian = Object.values(p.bagian).reduce((t, l) => t + l.length, 0)
      const benar = Object.values(p.kuis).reduce((t, n) => t + n, 0)
      return {
        u,
        p,
        bagian,
        benar,
        materiPoin: bagian * 10,
        kuisPoin: benar * 10,
        poin: poinOf(p),
        kuis: Object.keys(p.kuis).length,
      }
    })
    .sort((a, b) => b.poin - a.poin || a.u.nama.localeCompare(b.u.nama))

  const filtered = rows.filter((r) => (r.u.nama + ' ' + r.u.username).toLowerCase().includes(q.toLowerCase()))
  const posisi = rows.findIndex((r) => r.u.id === me?.id) + 1
  const tertinggi = rows[0]?.poin ?? 0
  const podium = [rows[1], rows[0], rows[2]]
  const mounted = useMounted()

  if (!mounted) return null

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <PageHeader title="Papan Peringkat" sub="Diurutkan berdasarkan poin dari materi dan kuis. Kumpulkan poin sebanyak mungkin!" />

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat icon={<Trophy className="h-4 w-4" />} label="Total peserta" value={String(rows.length)} />
        <Stat icon={<Crown className="h-4 w-4" />} label="Poin tertinggi" value={String(tertinggi)} />
        <Stat icon={<Award className="h-4 w-4" />} label="Posisi kamu" value={posisi ? `#${posisi}` : '-'} />
      </div>

      {rows.length > 0 && (
        <div className="mt-6 grid grid-cols-3 items-end gap-2 sm:gap-3">
          {podium.map((r, i) => {
            if (!r) return <div key={i} />
            const rank = i === 1 ? 1 : i === 0 ? 2 : 3
            return (
              <div
                key={r.u.id}
                className={`panel flex flex-col items-center p-3 text-center sm:p-4 ${rank === 1 ? 'border-volt/50 pb-6' : ''}`}
              >
                <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${rank === 1 ? 'bg-volt text-ink-950' : 'bg-ink-800 text-ink-300'}`}>
                  {rank === 1 ? <Crown className="h-4 w-4" /> : rank === 2 ? <Medal className="h-4 w-4" /> : <Award className="h-4 w-4" />}
                </span>
                <span className="mt-2 line-clamp-1 text-sm font-semibold">{r.u.nama}</span>
                <span className="text-xs text-ink-400">@{r.u.username}</span>
                <span className={`mt-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${badgeOf(r.poin).cls}`}>{badgeOf(r.poin).label}</span>
                <span className="num mt-1 text-lg font-semibold text-volt">{r.poin}</span>
                <span className="text-[11px] text-ink-400">poin</span>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">Klasemen lengkap</h2>
        <label className="flex items-center gap-2 rounded-lg border border-ink-700 bg-ink-900 px-3 py-2 focus-within:border-volt/60">
          <Search className="h-4 w-4 text-ink-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau username" className="w-44 bg-transparent text-sm outline-none placeholder:text-ink-400 sm:w-56" />
        </label>
      </div>

      <div className="panel mt-3 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-ink-850 text-left text-xs uppercase tracking-wider text-ink-400">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Nama</th>
              <th className="hidden px-4 py-3 sm:table-cell">Username</th>
              <th className="hidden px-4 py-3 text-right md:table-cell">Materi</th>
              <th className="px-4 py-3 text-right">Kuis</th>
              <th className="px-4 py-3 text-right">Poin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-700/60">
            {filtered.map((r, i) => (
              <tr key={r.u.id} className={r.u.id === me?.id ? 'bg-volt/5 text-volt' : ''}>
                <td className="num px-4 py-3">
                  {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                </td>
                <td className="px-4 py-3">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink-800 text-xs font-bold text-ink-100">
                      {r.u.nama[0]?.toUpperCase()}
                    </span>
                    {r.u.nama}
                    <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-medium ${badgeOf(r.poin).cls}`}>{badgeOf(r.poin).label}</span>
                    {r.u.id === me?.id && <span className="rounded bg-volt/15 px-1.5 py-0.5 text-[10px] font-semibold text-volt">Kamu</span>}
                  </span>
                </td>
                <td className="hidden px-4 py-3 text-ink-400 sm:table-cell">{r.u.username}</td>
                <td className="num hidden px-4 py-3 text-right text-ink-300 md:table-cell">{r.materiPoin}</td>
                <td className="num px-4 py-3 text-right text-ink-300" title={`${r.kuis} kuis dikerjakan`}>{r.kuisPoin}</td>
                <td className="num px-4 py-3 text-right font-semibold">{r.poin}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length && (
          <p className="p-6 text-center text-sm text-ink-400">
            {q ? `Tidak ada peserta yang cocok dengan “${q}”.` : 'Belum ada pengguna.'}
          </p>
        )}
      </div>

      <p className="mt-4 text-center text-xs text-ink-400">
        Setiap bagian materi dan jawaban kuis yang benar bernilai 10 poin.
      </p>
    </main>
  )
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="panel flex items-center gap-3 p-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-volt/10 text-volt">{icon}</span>
      <span>
        <span className="block text-xs text-ink-400">{label}</span>
        <span className="num block text-lg font-semibold">{value}</span>
      </span>
    </div>
  )
}
