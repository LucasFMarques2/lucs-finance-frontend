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

export function RegisterPage() {
  const register = useAppStore((s) => s.register)
  const login = useAppStore((s) => s.login)
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setErrors({})
    setLoading(true)
    try {
      await register({ name, email, password })
      // já entra direto depois de criar a conta
      await login({ email, password })
      toast.success('Conta criada! Bem-vindo ao LucksFinance.')
      navigate('/', { replace: true })
    } catch (error) {
      const parsed = parseApiError(error)
      setErrors(parsed.fieldErrors)
      toast.error(parsed.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Criar conta" subtitle="Comece a organizar suas faturas e pagamentos.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Nome" htmlFor="name" error={errors.name}>
          <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </FormField>

        <FormField label="Email" htmlFor="email" error={errors.email}>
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

        <FormField label="Senha" htmlFor="password" error={errors.password} hint="Mínimo de 8 caracteres">
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </FormField>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <LoaderCircle className="animate-spin" />}
          Criar conta
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Já tem conta?{' '}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Entrar
        </Link>
      </p>
    </AuthShell>
  )
}
