import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Award, Bell, BookOpen, Brain, CalendarDays, EyeOff, LogOut, RotateCcw, ShieldCheck, Smartphone, Target } from 'lucide-react'
import { logout, poinOf, progressOf, resetProgress, setPreference, statsOf, updateProfile, useCurrentUser, useLearn } from '@/lib/learn'
import { resetAccount, toast } from '@/lib/store'
import { useMounted } from '@/lib/hydration'
import { Field, PageHeader, ProgressBar, btnCls, btnDangerCls, btnGhostCls, fieldCls } from '@/components/ui'

export const Route = createFileRoute('/profile')({
  head: () => ({ meta: [{ title: 'Profil · Cryptonize' }] }),
  component: ProfilePage,
})

function ProfilePage() {
  const user = useCurrentUser()
  const poin = useLearn((s) => (user ? poinOf(progressOf(s, user.id)) : 0))
  const stats = useLearn((s) => (user ? statsOf(s, user.id) : null))
  const progress = useLearn((s) => (user ? progressOf(s, user.id) : null))
  const router = useRouter()
  const [error, setError] = useState('')
  const mounted = useMounted()
  if (!mounted || !user || !stats || !progress) return null

  const pref = user.preferensi ?? {}
  const joined = user.joinedAt
    ? new Date(user.joinedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
    : '—'
  const bagianPoin = Object.values(progress.bagian).reduce((t, l) => t + l.length, 0) * 10
  const kuisPoin = Object.values(progress.kuis).reduce((t, n) => t + n, 0) * 10
  const level = levelOf(poin)

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const res = updateProfile(user.id, {
      nama: String(f.get('nama') ?? ''),
      email: String(f.get('email') ?? ''),
      username: String(f.get('username') ?? ''),
      password: String(f.get('password') ?? ''),
      bio: String(f.get('bio') ?? ''),
    })
    if (!res.ok) return setError(res.error)
    setError('')
    e.currentTarget.reset()
    toast('Profil berhasil disimpan.', 'success')
  }

  const onLogout = () => {
    logout()
    toast('Kamu telah keluar.', 'info')
    router.history.push('/')
  }

  const onResetProgress = () => {
    if (!confirm('Reset seluruh progres belajar dan skor kuis kamu? Tindakan ini tidak dapat dibatalkan.')) return
    resetProgress(user.id)
    toast('Progres belajar direset.', 'info')
  }

  const onResetAccount = () => {
    if (!confirm('Kembalikan saldo, order, dan riwayat transaksi demo ke kondisi awal?')) return
    resetAccount()
    toast('Akun demo direset ke kondisi awal.', 'success')
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <PageHeader title="Profil" sub={`Peran: ${user.role === 'admin' ? 'Admin' : 'Pengguna'} · ${poin} poin`} />

      <section className="panel mb-6 flex flex-wrap items-center gap-4 p-6">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-volt text-2xl font-bold text-ink-950">
          {user.nama[0]?.toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold">{user.nama}</h2>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${level.cls}`}>{level.name}</span>
            {user.role === 'admin' && <span className="rounded bg-volt/10 px-2 py-0.5 text-xs text-volt">Admin</span>}
          </div>
          <p className="text-sm text-ink-400">@{user.username} · {user.email}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-400">
            <span className="inline-flex items-center gap-1 text-bull"><ShieldCheck className="h-3.5 w-3.5" /> Akun aktif</span>
            <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> Bergabung {joined}</span>
          </p>
          <p className="mt-2 max-w-xl text-sm text-ink-300">
            {user.bio?.trim() || 'Belum ada bio. Tambahkan deskripsi singkat tentang dirimu di bawah.'}
          </p>
        </div>
      </section>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<Target className="h-4 w-4" />} label="Poin" value={String(poin)} />
        <Stat icon={<BookOpen className="h-4 w-4" />} label="Materi selesai" value={`${stats.materiSelesai}/${stats.totalMateri}`} />
        <Stat icon={<Brain className="h-4 w-4" />} label="Kuis dikerjakan" value={`${stats.kuisDikerjakan}/${stats.totalKuis}`} />
        <Stat icon={<Award className="h-4 w-4" />} label="Rata-rata skor" value={`${stats.rataSkor}%`} />
      </div>

      <section className="panel mb-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Rincian poin</h2>
          <span className="num text-sm text-volt">{poin} poin</span>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 flex justify-between text-xs text-ink-400"><span>Materi</span><span className="num text-ink-200">{bagianPoin} poin</span></div>
            <ProgressBar value={bagianPoin} max={Math.max(poin, 1)} />
          </div>
          <div>
            <div className="mb-1.5 flex justify-between text-xs text-ink-400"><span>Kuis</span><span className="num text-ink-200">{kuisPoin} poin</span></div>
            <ProgressBar value={kuisPoin} max={Math.max(poin, 1)} />
          </div>
        </div>
        <div className="mt-4">
          <div className="mb-1.5 flex justify-between text-xs text-ink-400">
            <span>Level {level.name}</span>
            <span className="num text-ink-200">{level.next ? `${poin}/${level.next.min} menuju ${level.next.name}` : 'Level tertinggi'}</span>
          </div>
          <ProgressBar value={level.next ? poin - level.min : 1} max={level.next ? level.next.min - level.min : 1} />
        </div>
      </section>

      <form key={user.id + user.username + user.email} onSubmit={onSubmit} className="panel space-y-4 p-6">
        <h2 className="font-semibold">Ubah data akun</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama">
            <input name="nama" defaultValue={user.nama} required className={fieldCls} />
          </Field>
          <Field label="Email">
            <input name="email" type="email" defaultValue={user.email} required className={fieldCls} />
          </Field>
          <Field label="Username">
            <input name="username" defaultValue={user.username} required className={fieldCls} />
          </Field>
          <Field label="Kata sandi baru (kosongkan jika tidak diubah)">
            <input name="password" type="password" minLength={6} autoComplete="new-password" className={fieldCls} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Bio (maks. 240 karakter)">
              <textarea name="bio" rows={3} maxLength={240} defaultValue={user.bio ?? ''} placeholder="Contoh: Belajar kripto sambil kuliah." className={fieldCls} />
            </Field>
          </div>
        </div>
        {error && <p className="text-sm text-bear">{error}</p>}
        <button type="submit" className={btnCls}>
          Simpan perubahan
        </button>
      </form>

      <section className="panel mt-6 space-y-3 p-6">
        <h2 className="font-semibold">Aksi akun</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={onResetProgress} className={`${btnGhostCls} inline-flex items-center gap-2`}>
            <RotateCcw className="h-4 w-4" /> Reset progres belajar
          </button>
          <button onClick={onResetAccount} className={`${btnGhostCls} inline-flex items-center gap-2`}>
            <RotateCcw className="h-4 w-4" /> Reset akun demo
          </button>
          <button onClick={onLogout} className={`${btnDangerCls} inline-flex items-center gap-2`}>
            <LogOut className="h-4 w-4" /> Keluar
          </button>
        </div>
        <p className="text-xs text-ink-400">
          Reset progres hanya menghapus riwayat materi dan skor kuis. Reset akun demo mengembalikan saldo, order, dan transaksi simulasi ke kondisi awal.
        </p>
      </section>

      <section className="panel mt-6 space-y-1 p-6">
        <h2 className="mb-3 font-semibold">Preferensi</h2>
        <Toggle
          icon={<EyeOff className="h-4 w-4" />}
          label="Sembunyikan saldo"
          desc="Sembunyikan total saldo di header dan dompet."
          checked={Boolean(pref.sembunyikanSaldo)}
          onChange={(v) => setPreference(user.id, 'sembunyikanSaldo', v)}
        />
        <Toggle
          icon={<Smartphone className="h-4 w-4" />}
          label="Autentikasi dua faktor (demo)"
          desc="Minta kode tambahan saat masuk dari perangkat baru."
          checked={Boolean(pref.duaFaktor)}
          onChange={(v) => setPreference(user.id, 'duaFaktor', v)}
        />
        <Toggle
          icon={<Bell className="h-4 w-4" />}
          label="Notifikasi email"
          desc="Kirim ringkasan order dan hasil kuis ke email."
          checked={pref.notifikasiEmail !== false}
          onChange={(v) => setPreference(user.id, 'notifikasiEmail', v)}
        />
      </section>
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
      <div className="num mt-1 text-lg font-semibold">{value}</div>
    </div>
  )
}

const LEVELS = [
  { name: 'Bronze', min: 0, cls: 'bg-orange-400/10 text-orange-300' },
  { name: 'Silver', min: 100, cls: 'bg-slate-300/10 text-slate-200' },
  { name: 'Gold', min: 250, cls: 'bg-amber-400/10 text-amber-300' },
  { name: 'Platinum', min: 500, cls: 'bg-violet-400/10 text-violet-300' },
  { name: 'Diamond', min: 1000, cls: 'bg-cyan-400/10 text-cyan-300' },
]

function levelOf(poin: number) {
  let idx = 0
  for (let i = 0; i < LEVELS.length; i++) if (poin >= LEVELS[i].min) idx = i
  return { ...LEVELS[idx], next: LEVELS[idx + 1] as (typeof LEVELS)[number] | undefined }
}

function Toggle({
  icon,
  label,
  desc,
  checked,
  onChange,
}: {
  icon: React.ReactNode
  label: string
  desc: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center gap-3 border-t border-ink-700/60 py-3 first:border-0">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink-800 text-ink-300">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-ink-400">{desc}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-volt' : 'bg-ink-700'}`}
      >
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-ink-950 transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </div>
  )
}
