import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { register, login } from '@/lib/learn'
import { toast } from '@/lib/store'
import { Field, btnCls, fieldCls } from '@/components/ui'

export const Route = createFileRoute('/register')({
  head: () => ({ meta: [{ title: 'Daftar · Cryptonize' }] }),
  component: RegisterPage,
})

function RegisterPage() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [password, setPassword] = useState('')
  const strength = password.length === 0 ? 0 : password.length >= 8 && /[0-9]/.test(password) && /[A-Za-z]/.test(password) ? 3 : password.length >= 6 ? 2 : 1

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const nama = String(f.get('nama') ?? '')
    const email = String(f.get('email') ?? '')
    const username = String(f.get('username') ?? '')
    const password = String(f.get('password') ?? '')
    const konfirmasi = String(f.get('konfirmasi') ?? '')
    if (password !== konfirmasi) return setError('Konfirmasi kata sandi tidak cocok.')

    const res = register({ nama, email, username, password })
    if (!res.ok) return setError(res.error)

    const masuk = login(res.data.username, password)
    if (!masuk.ok) {
      toast('Akun berhasil dibuat. Silakan masuk.', 'success')
      router.history.push('/login')
      return
    }
    toast(`Akun berhasil dibuat. Selamat datang, ${res.data.nama}!`, 'success')
    router.history.push('/dashboard')
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <div className="panel p-6">
        <h1 className="text-xl font-semibold">Buat akun baru</h1>
        <p className="mt-1 text-sm text-ink-400">Gratis, tanpa biaya. Langsung dapat saldo demo untuk latihan trading.</p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <Field label="Nama">
            <input name="nama" required autoComplete="name" className={fieldCls} />
          </Field>
          <Field label="Email">
            <input name="email" type="email" required autoComplete="email" className={fieldCls} />
          </Field>
          <Field label="Username">
            <input name="username" required autoComplete="username" className={fieldCls} />
          </Field>
          <Field label="Kata sandi (minimal 6 karakter)">
            <input
              name="password"
              type="password"
              minLength={6}
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={fieldCls}
            />
          </Field>
          <div>
            <div className="flex gap-1" aria-hidden="true">
              {[1, 2, 3].map((n) => (
                <span key={n} className={`h-1 flex-1 rounded-full ${strength >= n ? (strength === 3 ? 'bg-bull' : strength === 2 ? 'bg-volt' : 'bg-bear') : 'bg-ink-700'}`} />
              ))}
            </div>
            <p className="mt-1 text-xs text-ink-400">
              {strength === 0 ? 'Gunakan minimal 6 karakter.' : strength === 1 ? 'Lemah — tambahkan lebih banyak karakter.' : strength === 2 ? 'Cukup kuat — campur huruf dan angka untuk lebih aman.' : 'Kuat.'}
            </p>
          </div>
          <Field label="Konfirmasi kata sandi">
            <input name="konfirmasi" type="password" minLength={6} required autoComplete="new-password" className={fieldCls} />
          </Field>
          {error && <p className="text-sm text-bear">{error}</p>}
          <button type="submit" className={`${btnCls} w-full`}>
            Daftar
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-ink-400">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-volt hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </main>
  )
}
