import axios from 'axios'

const TOKEN_KEY = 'lucksfinance.token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  // o Render grátis pode levar ~1 minuto para ligar
  timeout: 70_000,
})

http.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let unauthorizedHandler: (() => void) | null = null

export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler
}

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const status: number | undefined = error?.response?.status
    const url: string = error?.config?.url ?? ''
    const isAuthRoute = url.startsWith('/auth')
    if ((status === 401 || status === 403) && !isAuthRoute && tokenStorage.get()) {
      unauthorizedHandler?.()
    }

    return Promise.reject(error)
  },
)
