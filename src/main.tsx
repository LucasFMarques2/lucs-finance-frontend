import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { toast } from 'sonner'

import { App } from '@/app/App'
import { useAppStore } from '@/app/store'
import { onUnauthorized } from '@/lib/http'
import './index.css'

onUnauthorized(() => {
  const { token, logout } = useAppStore.getState()
  if (!token) return
  logout()
  toast.error('Sua sessão expirou. Entre novamente.', { id: 'session-expired' })
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
