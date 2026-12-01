import type { AppSlice } from '@/app/store'
import { tokenStorage } from '@/lib/http'
import { authApi } from './api'
import type { LoginInput, RegisterInput } from './types'

export type AuthSlice = {
  token: string | null
  login: (input: LoginInput) => Promise<void>
  register: (input: RegisterInput) => Promise<void>
  setToken: (token: string) => void
  logout: () => void
}

export const createAuthSlice: AppSlice<AuthSlice> = (set, get) => ({
  token: tokenStorage.getValid(),

  login: async (input) => {
    const token = await authApi.login(input)
    tokenStorage.set(token)
    set({ token })
  },

  register: async (input) => {
    await authApi.register(input)
  },

  setToken: (token) => {
    tokenStorage.set(token)
    set({ token })
  },

  logout: () => {
    tokenStorage.clear()
    // limpa os dados do usuário anterior em todos os slices
    get().resetUser()
    get().resetInvoices()
    get().resetPayments()
    get().resetPeriods()
    get().resetMonth()
    set({ token: null })
  },
})
