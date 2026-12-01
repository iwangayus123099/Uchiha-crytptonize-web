import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, BookOpen, Brain, LineChart, Trophy, Wallet } from 'lucide-react'
import { kuisBest, poinOf, progressOf, statsOf, useCurrentUser, useLearn } from '@/lib/learn'
import { useAccount, useQuotes } from '@/lib/store'
import { useWatchlist } from '@/lib/watchlist'
import { fmtAmount, fmtDateTime, fmtPct, fmtPrice, fmtUsd } from '@/lib/format'
import { useMounted } from '@/lib/hydration'
import { PageHeader, ProgressBar, btnGhostCls } from '@/components/ui'

export const Route = createFileRoute('/dashboard')({
  head: () => ({ meta: [{ title: 'Dashboard · Cryptonize' }] }),
  component: DashboardPage,
})

function DashboardPage() {
  const user = useCurrentUser()
  const materi = useLearn((s) => s.materi)
  const kuis = useLearn((s) => s.kuis)
  const progress = useLearn((s) => (user ? progressOf(s, user.id) : null))
  const stats = useLearn((s) => (user ? statsOf(s, user.id) : null))
  const balances = useAccount((a) => a.balances)
  const txs = useAccount((a) => a.transactions)
  const orders = useAccount((a) => a.orders)
  const quotes = useQuotes()
  const watch = useWatchlist()
  const mounted = useMounted()
  if (!mounted || !user || !progress || !stats) return null

  const holdings = Object.entries(balances).filter(([sym, amt]) => sym !== 'USDT' && amt > 0)
  const nilai = Object.entries(balances).reduce((sum, [s, amt]) => sum + amt * (s === 'USDT' ? 1 : (quotes[s]?.price ?? 0)), 0)
  const totalBagian = materi.reduce((t, m) => t + m.bagian.length, 0)
  const bagianSelesai = materi.reduce((t, m) => t + (progress.bagian[m.id]?.length ?? 0), 0)
  const pnl = holdings.reduce((sum, [sym, amt]) => {
    const price = quotes[sym]?.price ?? 0
    const change = quotes[sym]?.change24h ?? 0
    return sum + amt * price - (amt * price) / (1 + change / 100)
  }, 0)
  const openOrders = orders.filter((o) => o.status === 'open').length

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6">
      <PageHeader title={`Halo, ${user.nama}`} sub="Ringkasan belajar dan simulasi trading kamu." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Poin" value={String(poinOf(progress))} />
        <Stat label="Saldo USDT" value={fmtUsd(balances.USDT ?? 0)} />
        <Stat label="Nilai portofolio" value={fmtUsd(nilai)} />
        <Stat label="Aset dimiliki" value={String(holdings.length)} />
        <Stat label="Materi selesai" value={`${stats.materiSelesai}/${stats.totalMateri}`} />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <QuickLink to="/materi" icon={<BookOpen className="h-4 w-4" />} title="Lanjut belajar" sub={`${bagianSelesai}/${totalBagian} bagian`} />
        <QuickLink to="/kuis" icon={<Brain className="h-4 w-4" />} title="Kerjakan kuis" sub={`${stats.kuisDikerjakan}/${stats.totalKuis} selesai`} />
        <QuickLink to="/trade" icon={<LineChart className="h-4 w-4" />} title="Terminal trading" sub="Beli, jual, limit" />
        <QuickLink to="/wallet" icon={<Wallet className="h-4 w-4" />} title="Dompet" sub="Deposit & tarik" />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="panel p-4">
          <div className="text-xs text-ink-400">PnL hari ini</div>
          <div className={`num mt-1 text-xl font-semibold ${pnl >= 0 ? 'text-bull' : 'text-bear'}`}>
            {pnl >= 0 ? '+' : '-'}{fmtUsd(Math.abs(pnl))}
          </div>
        </div>
        <div className="panel p-4">
          <div className="text-xs text-ink-400">Order terbuka</div>
          <div className="num mt-1 text-xl font-semibold">{openOrders}</div>
        </div>
        <div className="panel p-4">
          <div className="text-xs text-ink-400">Rata-rata skor kuis</div>
          <div className="num mt-1 text-xl font-semibold">{stats.rataSkor}%</div>
        </div>
      </div>

      <section className="panel mt-4 p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-semibold">Pasar pilihan</h2>
          <Link to="/markets" className="text-xs text-volt hover:underline">Kelola favorit</Link>
        </div>
        {watch.length ? (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {watch.slice(0, 4).map((sym) => {
              const q = quotes[sym]
              if (!q) return null
              return (
                <Link key={sym} to="/trade" search={{ pair: sym }} className="rounded-lg border border-ink-700/70 p-3 transition hover:border-volt/50">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{sym}<span className="text-xs font-normal text-ink-400">/USDT</span></span>
                    <span className={`num text-xs ${q.change24h >= 0 ? 'text-bull' : 'text-bear'}`}>{fmtPct(q.change24h)}</span>
                  </div>
                  <div className="num mt-1 text-sm text-ink-200">{fmtPrice(q.price)}</div>
                </Link>
              )
            })}
          </div>
        ) : (
          <p className="text-sm text-ink-400">Belum ada favorit. Tandai aset di halaman Pasar untuk memantaunya di sini.</p>
        )}
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="panel p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-semibold">Progres belajar</h2>
            <Link to="/materi" className="inline-flex items-center gap-1 text-xs text-volt hover:underline">
              Semua materi <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="mb-5 rounded-lg bg-ink-850 p-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-ink-300">Total bagian selesai</span>
              <span className="num">{bagianSelesai}/{totalBagian}</span>
            </div>
            <ProgressBar value={bagianSelesai} max={Math.max(totalBagian, 1)} />
          </div>
          <ul className="space-y-4">
            {materi.map((m) => {
              const n = progress.bagian[m.id]?.length ?? 0
              return (
                <li key={m.id}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <Link to="/materi/$id" params={{ id: m.id }} className="hover:text-volt">
                      {m.judul}
                    </Link>
                    <span className="num text-ink-400">
                      {n}/{m.bagian.length}
                    </span>
                  </div>
                  <ProgressBar value={n} max={m.bagian.length} />
                </li>
              )
            })}
          </ul>
        </section>

        <section className="panel p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-semibold">Kuis</h2>
            <Link to="/kuis" className="inline-flex items-center gap-1 text-xs text-volt hover:underline">
              Daftar kuis <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="divide-y divide-ink-700/60">
            {kuis.map((k) => (
              <li key={k.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <Link to="/kuis/$id" params={{ id: k.id }} className="hover:text-volt">
                  {k.judul}
                </Link>
                <span className="num shrink-0 text-xs text-ink-400">
                  skor {kuisBest(progress, k.id)}/{k.soal.length}
                </span>
              </li>
            ))}
          </ul>
          {!kuis.length && <p className="text-sm text-ink-400">Belum ada kuis.</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/kuis" className={btnGhostCls}>
              Mulai kuis
            </Link>
            <Link to="/leaderboard" className={btnGhostCls}>
              <Trophy className="mr-1 inline h-3.5 w-3.5" /> Peringkat
            </Link>
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <section className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Portofolio</h2>
            <Link to="/wallet" className="text-xs text-volt hover:underline">Lihat dompet</Link>
          </div>
          {holdings.length ? (
            <ul className="divide-y divide-ink-700/60">
              {holdings.map(([sym, amt]) => (
                <li key={sym} className="flex items-center justify-between py-2.5 text-sm">
                  <Link to="/trade" search={{ pair: sym }} className="font-medium hover:text-volt">{sym}</Link>
                  <span className="num text-ink-300">{fmtAmount(amt)}</span>
                  <span className="num">{fmtUsd(amt * (quotes[sym]?.price ?? 0))}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-400">Belum ada aset selain USDT.</p>
          )}
        </section>

        <section className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Aktivitas terakhir</h2>
            <Link to="/wallet" className="text-xs text-volt hover:underline">Semua transaksi</Link>
          </div>
          <ul className="divide-y divide-ink-700/60">
            {txs.slice(0, 5).map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="capitalize text-ink-300">{t.kind} {t.symbol}</span>
                <span className="num text-xs text-ink-400">{fmtAmount(t.amount)}</span>
                <span className="num text-xs text-ink-400">{fmtDateTime(t.createdAt)}</span>
              </li>
            ))}
          </ul>
          {!txs.length && <p className="text-sm text-ink-400">Belum ada transaksi.</p>}
        </section>
      </div>
    </main>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel p-4">
      <div className="text-xs text-ink-400">{label}</div>
      <div className="num mt-1 text-xl font-semibold">{value}</div>
    </div>
  )
}

function QuickLink({ to, icon, title, sub }: { to: '/materi' | '/kuis' | '/trade' | '/wallet'; icon: React.ReactNode; title: string; sub: string }) {
  return (
    <Link to={to} className="panel flex items-center gap-3 p-4 transition hover:border-volt/50">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-volt/10 text-volt">{icon}</span>
      <span>
        <span className="block text-sm font-medium">{title}</span>
        <span className="num block text-xs text-ink-400">{sub}</span>
      </span>
    </Link>
  )
}
