import { Navigate, Outlet } from 'react-router'

import { useAppStore } from '@/app/store'

/** Só deixa passar quem tem token. */
export function ProtectedRoute() {
  const token = useAppStore((s) => s.token)
  return token ? <Outlet /> : <Navigate to="/login" replace />
}

/** Login e cadastro: quem já está logado vai direto para o app. */
export function PublicOnlyRoute() {
  const token = useAppStore((s) => s.token)
  return token ? <Navigate to="/" replace /> : <Outlet />
}
