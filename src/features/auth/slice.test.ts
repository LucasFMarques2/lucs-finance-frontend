import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useAppStore } from '@/app/store'
import { authApi } from '@/features/auth/api'
import { makeInvoice, makePayment, makePeriod } from '@/test/factories'
import { resetStore } from '@/test/store'

vi.mock('@/features/auth/api', () => ({
  authApi: { login: vi.fn(), register: vi.fn() },
}))

const TOKEN_KEY = 'lucksfinance.token'

beforeEach(() => {
  vi.clearAllMocks()
  resetStore({ token: null })
})

describe('auth slice', () => {
  it('login guarda o token no estado e no localStorage', async () => {
    vi.mocked(authApi.login).mockResolvedValue('jwt-123')

    await useAppStore.getState().login({ email: 'lucas@gmail.com', password: '12345678' })

    expect(authApi.login).toHaveBeenCalledWith({ email: 'lucas@gmail.com', password: '12345678' })
    expect(useAppStore.getState().token).toBe('jwt-123')
    expect(localStorage.getItem(TOKEN_KEY)).toBe('jwt-123')
  })

  it('login com erro não salva token', async () => {
    vi.mocked(authApi.login).mockRejectedValue(new Error('403'))

    await expect(useAppStore.getState().login({ email: 'x@x.com', password: 'errada' })).rejects.toThrow()

    expect(useAppStore.getState().token).toBeNull()
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  it('setToken troca o token (usado depois de alterar o email)', () => {
    useAppStore.getState().setToken('novo-token')

    expect(useAppStore.getState().token).toBe('novo-token')
    expect(localStorage.getItem(TOKEN_KEY)).toBe('novo-token')
  })

  it('logout apaga o token e os dados do usuário anterior', () => {
    localStorage.setItem(TOKEN_KEY, 'jwt-123')
    resetStore({
      token: 'jwt-123',
      profile: { id: 1, userName: 'Lucas', userEmail: 'lucas@gmail.com' },
      invoices: [makeInvoice()],
      payments: [makePayment()],
      periods: [makePeriod()],
    })

    useAppStore.getState().logout()

    const state = useAppStore.getState()
    expect(state.token).toBeNull()
    expect(state.profile).toBeNull()
    expect(state.invoices).toEqual([])
    expect(state.payments).toEqual([])
    expect(state.periods).toEqual([])
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
  })
})
