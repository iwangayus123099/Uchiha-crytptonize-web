import { Outlet, createFileRoute } from '@tanstack/react-router'

// Induk untuk /kuis (daftar kuis) dan /kuis/$id (lembar soal).
export const Route = createFileRoute('/kuis')({
  component: () => <Outlet />,
})
