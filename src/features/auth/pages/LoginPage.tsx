import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'

import { useAppStore } from '@/app/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/shared/FormField'
import { parseApiError } from '@/lib/errors'
import { AuthShell } from '../components/AuthShell'

export function LoginPage() {
  const login = useAppStore((s) => s.login)
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    try {
      await login({ email, password })
      navigate('/', { replace: true })
    } catch (error) {
      const { status, message } = parseApiError(error)
      toast.error(status === 401 || status === 403 ? 'Email ou senha incorretos' : message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Entrar" subtitle="Acesse sua conta para ver suas finanças.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Email" htmlFor="email">
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="voce@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </FormField>

        <FormField label="Senha" htmlFor="password">
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </FormField>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <LoaderCircle className="animate-spin" />}
          Entrar
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Ainda não tem conta?{' '}
        <Link to="/cadastro" className="font-medium text-primary hover:underline">
          Criar conta
        </Link>
      </p>
    </AuthShell>
  )
}
