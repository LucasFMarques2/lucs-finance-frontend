import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { toast } from 'sonner'

import { App } from '@/app/App'
import { useAppStore } from '@/app/store'
import { logoutIfTokenExpired, onUnauthorized } from '@/lib/http'
import './index.css'

// Token expirado ou inválido: sai da conta e volta para o login.
onUnauthorized(() => {
  const { token, logout } = useAppStore.getState()
  if (!token) return
  logout()
  toast.error('Sua sessão expirou. Entre novamente.', { id: 'session-expired' })
})

// Voltou para a aba depois de um tempo (ex.: no dia seguinte): confere se o token ainda vale.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') logoutIfTokenExpired()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
