import axios from 'axios'
import { toast } from 'sonner'

const TOKEN_KEY = 'lucksfinance.token'

/** Lê o "exp" do JWT (em segundos). Devolve null se não der para ler. */
function tokenExpiration(token: string): number | null {
  try {
    const payload = token.split('.')[1]
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const exp = JSON.parse(json).exp
    return typeof exp === 'number' ? exp : null
  } catch {
    return null
  }
}

export function isTokenExpired(token: string, now = Date.now()) {
  const exp = tokenExpiration(token)
  return exp !== null && exp * 1000 <= now
}

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
  /** Token salvo, se ainda estiver válido. Um token vencido é apagado. */
  getValid: () => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token && isTokenExpired(token)) {
      localStorage.removeItem(TOKEN_KEY)
      return null
    }
    return token
  },
}

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 70_000,
})

let unauthorizedHandler: (() => void) | null = null

export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler
}

/** Se o token venceu, sai da conta. Devolve true quando saiu. */
export function logoutIfTokenExpired() {
  const token = tokenStorage.get()
  if (token && isTokenExpired(token)) {
    unauthorizedHandler?.()
    return true
  }
  return false
}

const SLOW_REQUEST_MS = 5_000
const SLOW_TOAST_ID = 'server-waking'
let pending = 0
let slowTimer: ReturnType<typeof setTimeout> | null = null

function requestStarted() {
  pending++
  if (!slowTimer) {
    slowTimer = setTimeout(() => {
      toast.loading('O servidor está ligando, pode levar até 1 minuto…', { id: SLOW_TOAST_ID })
    }, SLOW_REQUEST_MS)
  }
}

function requestFinished() {
  pending = Math.max(0, pending - 1)
  if (pending === 0) {
    if (slowTimer) clearTimeout(slowTimer)
    slowTimer = null
    toast.dismiss(SLOW_TOAST_ID)
  }
}

http.interceptors.request.use((config) => {
  const isAuthRoute = (config.url ?? '').startsWith('/auth')
  if (!isAuthRoute && logoutIfTokenExpired()) {
    return Promise.reject(new axios.CanceledError('Sessão expirada'))
  }

  const token = tokenStorage.get()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  requestStarted()
  return config
})

http.interceptors.response.use(
  (response) => {
    requestFinished()
    return response
  },
  (error) => {
    if (!axios.isCancel(error)) requestFinished()

    const status: number | undefined = error?.response?.status
    const url: string = error?.config?.url ?? ''
    const isAuthRoute = url.startsWith('/auth')
    if ((status === 401 || status === 403) && !isAuthRoute && tokenStorage.get()) {
      unauthorizedHandler?.()
    }

    return Promise.reject(error)
  },
)
