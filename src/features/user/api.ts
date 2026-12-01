import { http } from '@/lib/http'
import type { ChangePasswordInput, UserPatch, UserProfile } from './types'

export const userApi = {
  async getMe(): Promise<UserProfile> {
    const { data } = await http.get<UserProfile>('/usuario')
    return data
  },

  /** O backend devolve um token novo porque o JWT guarda o email. */
  async patch(changes: UserPatch): Promise<{ user: UserProfile; token: string }> {
    const { data } = await http.patch<{ user: UserProfile; token: string }>('/usuario', changes)
    return data
  },

  async changePassword(input: ChangePasswordInput): Promise<void> {
    await http.patch('/usuario/senha', input)
  },
}
