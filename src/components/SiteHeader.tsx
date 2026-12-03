import { Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { ArrowUpRight, Bell, CheckCircle2, Clock3, LogOut, Wallet } from 'lucide-react'
import { Logo } from './Logo'
import { useAccount, useQuotes } from '@/lib/store'
import { logout, useCurrentUser } from '@/lib/learn'
import { fmtAmount, fmtDateTime, fmtPrice, fmtUsd } from '@/lib/format'

type NavTo = '/dashboard' | '/markets' | '/trade' | '/wallet' | '/materi' | '/kuis' | '/leaderboard' | '/admin'

export function SiteHeader() {
  const balances = useAccount((a) => a.balances)
  const orders = useAccount((a) => a.orders)
  const transactions = useAccount((a) => a.transactions)
  const quotes = useQuotes()
  const user = useCurrentUser()
  const router = useRouter()
  const [notifOpen, setNotifOpen] = useState(false)
  const total = Object.entries(balances).reduce((sum, [s, amt]) => sum + amt * (s === 'USDT' ? 1 : (quotes[s]?.price ?? 0)), 0)
  const hidden = Boolean(user?.preferensi?.sembunyikanSaldo)

  const nav: { to: NavTo; label: string }[] = [
    ...(user ? [{ to: '/dashboard' as const, label: 'Dashboard' }] : []),
    { to: '/markets', label: 'Pasar' },
    { to: '/trade', label: 'Trade' },
    { to: '/wallet', label: 'Dompet' },
    { to: '/materi', label: 'Belajar' },
    { to: '/kuis', label: 'Kuis' },
    { to: '/leaderboard', label: 'Peringkat' },
    ...(user?.role === 'admin' ? [{ to: '/admin' as const, label: 'Admin' }] : []),
  ]

  const openOrders = orders.filter((o) => o.status === 'open')
  const pending = transactions.filter((t) => t.status === 'Diproses')
  const unread = openOrders.length + pending.length
  const closeNotif = () => setNotifOpen(false)

  const onLogout = () => {
    logout()
    router.history.push('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-ink-700/60 bg-ink-950/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-6 px-4 sm:px-6">
        <Link to="/" aria-label="Cryptonize beranda">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="rounded-md px-3 py-1.5 text-sm text-ink-300 transition hover:bg-ink-800 hover:text-ink-100"
              activeProps={{ className: '!text-ink-100 bg-ink-800' }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {user && (
          <Link
            to="/wallet"
            className="hidden items-center gap-2 rounded-md border border-ink-700 px-3 py-1.5 text-sm sm:flex hover:border-ink-600"
          >
            <Wallet className="h-4 w-4 text-volt" />
            <span className="num">{hidden ? '••••••' : fmtUsd(total)}</span>
          </Link>
          )}

          {user && (
          <div className="relative">
            <button
              onClick={() => setNotifOpen((o) => !o)}
              className="relative rounded-md p-2 text-ink-300 hover:bg-ink-800 hover:text-ink-100"
              aria-label="Notifikasi"
              aria-expanded={notifOpen}
            >
              <Bell className="h-4 w-4" />
              {unread > 0 && (
                <span className="num absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-volt px-1 text-[10px] font-bold text-ink-950">
                  {unread}
                </span>
              )}
            </button>

            {notifOpen && (
              <>
                <button className="fixed inset-0 z-40 cursor-default" aria-label="Tutup notifikasi" onClick={closeNotif} />
                <div className="absolute right-0 top-full z-50 mt-2 w-[330px] overflow-hidden rounded-xl border border-ink-700 bg-ink-900 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-ink-700/70 px-4 py-3">
                    <span className="text-sm font-semibold">Notifikasi</span>
                    <span className="rounded-full bg-ink-800 px-2 py-0.5 text-xs text-ink-300">{openOrders.length} order terbuka</span>
                  </div>
                  <div className="scroll-thin max-h-80 overflow-y-auto">
                    {openOrders.slice(0, 3).map((o) => (
                      <Link
                        key={o.id}
                        to="/trade"
                        search={{ pair: o.symbol }}
                        onClick={closeNotif}
                        className="flex gap-3 border-b border-ink-700/40 px-4 py-3 text-sm hover:bg-ink-850"
                      >
                        <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-volt" />
                        <span>
                          <span className="block">
                            Order {o.side === 'buy' ? 'beli' : 'jual'} {o.symbol} masih terbuka
                          </span>
                          <span className="num block text-xs text-ink-400">
                            {fmtAmount(o.amount)} {o.symbol} @ {fmtPrice(o.price)} USDT
                          </span>
                        </span>
                      </Link>
                    ))}
                    {pending.slice(0, 2).map((t) => (
                      <Link
                        key={t.id}
                        to="/wallet"
                        onClick={closeNotif}
                        className="flex gap-3 border-b border-ink-700/40 px-4 py-3 text-sm hover:bg-ink-850"
                      >
                        <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-volt" />
                        <span>
                          <span className="block">Penarikan {t.symbol} sedang diproses</span>
                          <span className="num block text-xs text-ink-400">{fmtAmount(t.amount)} {t.symbol} · {fmtDateTime(t.createdAt)}</span>
                        </span>
                      </Link>
                    ))}
                    {transactions.slice(0, 3).map((t) => (
                      <Link
                        key={t.id}
                        to="/wallet"
                        onClick={closeNotif}
                        className="flex gap-3 border-b border-ink-700/40 px-4 py-3 text-sm last:border-0 hover:bg-ink-850"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-bull" />
                        <span>
                          <span className="block capitalize">{t.kind} {t.symbol} {t.status === 'Selesai' ? 'selesai' : 'diproses'}</span>
                          <span className="num block text-xs text-ink-400">{fmtAmount(t.amount)} {t.symbol} · {fmtDateTime(t.createdAt)}</span>
                        </span>
                      </Link>
                    ))}
                    {!openOrders.length && !pending.length && !transactions.length && (
                      <p className="px-4 py-8 text-center text-sm text-ink-400">Belum ada notifikasi.</p>
                    )}
                  </div>
                  <Link
                    to="/wallet"
                    onClick={closeNotif}
                    className="flex items-center justify-center gap-1 border-t border-ink-700/70 px-4 py-2.5 text-xs text-volt hover:bg-ink-850"
                  >
                    Lihat semua transaksi <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </>
            )}
          </div>
          )}

          {user ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-full bg-ink-800 py-1 pl-1 pr-3 hover:bg-ink-700"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-volt text-xs font-bold text-ink-950">
                  {user.nama[0]?.toUpperCase()}
                </span>
                <span className="hidden text-xs text-ink-300 lg:inline">{user.nama}</span>
              </Link>
              <button
                onClick={onLogout}
                className="rounded-md p-2 text-ink-300 hover:bg-ink-800 hover:text-ink-100"
                aria-label="Keluar"
                title="Keluar"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="rounded-md px-3 py-1.5 text-sm text-ink-300 hover:text-ink-100">
                Masuk
              </Link>
              <Link to="/register" className="rounded-md bg-volt px-3 py-1.5 text-sm font-semibold text-ink-950 hover:bg-volt-dim">
                Daftar
              </Link>
            </div>
          )}
        </div>
      </div>
      <nav className="scroll-thin flex overflow-x-auto border-t border-ink-700/60 md:hidden">
        {nav.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className="flex-1 whitespace-nowrap px-3 py-2 text-center text-sm text-ink-300"
            activeProps={{ className: '!text-volt' }}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
