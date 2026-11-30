import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Award, BookOpen, Brain, LogOut, RotateCcw, ShieldCheck, Target } from 'lucide-react'
import { logout, poinOf, progressOf, resetProgress, statsOf, updateProfile, useCurrentUser, useLearn } from '@/lib/learn'
import { resetAccount, toast } from '@/lib/store'
import { Field, PageHeader, btnCls, btnDangerCls, btnGhostCls, fieldCls } from '@/components/ui'

export const Route = createFileRoute('/profile')({
  head: () => ({ meta: [{ title: 'Profil · Cryptonize' }] }),
  component: ProfilePage,
})

function ProfilePage() {
  const user = useCurrentUser()
  const poin = useLearn((s) => (user ? poinOf(progressOf(s, user.id)) : 0))
  const stats = useLearn((s) => (user ? statsOf(s, user.id) : null))
  const router = useRouter()
  const [error, setError] = useState('')
  if (!user || !stats) return null

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const res = updateProfile(user.id, {
      nama: String(f.get('nama') ?? ''),
      email: String(f.get('email') ?? ''),
      username: String(f.get('username') ?? ''),
      password: String(f.get('password') ?? ''),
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
          <h2 className="text-lg font-semibold">{user.nama}</h2>
          <p className="text-sm text-ink-400">@{user.username} · {user.email}</p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-bull">
            <ShieldCheck className="h-3.5 w-3.5" /> Akun aktif
            {user.role === 'admin' && <span className="ml-2 rounded bg-volt/10 px-2 py-0.5 text-volt">Admin</span>}
          </p>
        </div>
      </section>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<Target className="h-4 w-4" />} label="Poin" value={String(poin)} />
        <Stat icon={<BookOpen className="h-4 w-4" />} label="Materi selesai" value={`${stats.materiSelesai}/${stats.totalMateri}`} />
        <Stat icon={<Brain className="h-4 w-4" />} label="Kuis dikerjakan" value={`${stats.kuisDikerjakan}/${stats.totalKuis}`} />
        <Stat icon={<Award className="h-4 w-4" />} label="Rata-rata skor" value={`${stats.rataSkor}%`} />
      </div>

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
