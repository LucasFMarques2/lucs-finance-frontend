import { http } from '@/lib/http'
import type { LoginInput, RegisterInput } from './types'

export const authApi = {
  async login(input: LoginInput): Promise<string> {
    const { data } = await http.post<{ token: string }>('/auth/login', input)
    return data.token
  },

  async register(input: RegisterInput): Promise<void> {
    await http.post('/auth/registro', input)
  },
}
