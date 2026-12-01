import type { AppSlice } from '@/app/store'
import { userApi } from './api'
import type { ChangePasswordInput, UserPatch, UserProfile } from './types'

export type UserSlice = {
  profile: UserProfile | null
  fetchProfile: () => Promise<void>
  updateProfile: (changes: UserPatch) => Promise<void>
  changePassword: (input: ChangePasswordInput) => Promise<void>
  resetUser: () => void
}

export const createUserSlice: AppSlice<UserSlice> = (set, get) => ({
  profile: null,

  fetchProfile: async () => {
    const profile = await userApi.getMe()
    set({ profile })
  },

  updateProfile: async (changes) => {
    const { user, token } = await userApi.patch(changes)
    // troca o token: se o email mudou, o antigo deixa de valer
    get().setToken(token)
    set({ profile: user })
  },

  changePassword: async (input) => {
    await userApi.changePassword(input)
  },

  resetUser: () => set({ profile: null }),
})
