import { useState, type FormEvent, type ReactNode } from 'react'
import { KeyRound, LoaderCircle, UserRound } from 'lucide-react'
import { toast } from 'sonner'

import { useAppStore } from '@/app/store'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/shared/FormField'
import { parseApiError } from '@/lib/errors'
import { cn } from '@/lib/utils'
import type { UserPatch } from '../types'

type Tab = 'dados' | 'senha'

/**
 * Modal de perfil: fecha clicando fora, com Esc ou no X.
 * O conteúdo é desmontado ao fechar, então os formulários sempre abrem limpos.
 */
export function UserProfileDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [tab, setTab] = useState<Tab>('dados')

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        onOpenChange(value)
        if (!value) setTab('dados')
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Minha conta</DialogTitle>
          <DialogDescription className="sr-only">Altere seus dados ou sua senha.</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
          <TabButton active={tab === 'dados'} onClick={() => setTab('dados')}>
            <UserRound /> Dados
          </TabButton>
          <TabButton active={tab === 'senha'} onClick={() => setTab('senha')}>
            <KeyRound /> Senha
          </TabButton>
        </div>

        {tab === 'dados' ? <ProfileForm onDone={() => onOpenChange(false)} /> : <PasswordForm onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex cursor-pointer items-center justify-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition [&_svg]:size-4',
        active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}

function ProfileForm({ onDone }: { onDone: () => void }) {
  const profile = useAppStore((s) => s.profile)
  const updateProfile = useAppStore((s) => s.updateProfile)

  const [userName, setUserName] = useState(profile?.userName ?? '')
  const [userEmail, setUserEmail] = useState(profile?.userEmail ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    // PATCH: manda só o que mudou
    const changes: UserPatch = {}
    if (userName.trim() !== profile?.userName) changes.userName = userName.trim()
    if (userEmail.trim() !== profile?.userEmail) changes.userEmail = userEmail.trim()

    if (Object.keys(changes).length === 0) {
      onDone()
      return
    }

    setErrors({})
    setLoading(true)
    try {
      await updateProfile(changes)
      toast.success('Dados atualizados')
      onDone()
    } catch (error) {
      const parsed = parseApiError(error)
      setErrors(parsed.fieldErrors)
      toast.error(parsed.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Nome" htmlFor="userName" error={errors.userName}>
        <Input id="userName" value={userName} onChange={(e) => setUserName(e.target.value)} required />
      </FormField>

      <FormField label="Email" htmlFor="userEmail" error={errors.userEmail}>
        <Input id="userEmail" type="email" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} required />
      </FormField>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" disabled={loading}>
          {loading && <LoaderCircle className="animate-spin" />}
          Salvar
        </Button>
      </div>
    </form>
  )
}

function PasswordForm({ onDone }: { onDone: () => void }) {
  const changePassword = useAppStore((s) => s.changePassword)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()

    if (newPassword !== confirmPassword) {
      setErrors({ confirmPassword: 'As senhas não conferem' })
      return
    }

    setErrors({})
    setLoading(true)
    try {
      await changePassword({ currentPassword, newPassword })
      toast.success('Senha alterada')
      onDone()
    } catch (error) {
      const parsed = parseApiError(error)
      setErrors(parsed.fieldErrors)
      toast.error(parsed.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FormField label="Senha atual" htmlFor="currentPassword" error={errors.currentPassword}>
        <Input
          id="currentPassword"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
        />
      </FormField>

      <FormField label="Nova senha" htmlFor="newPassword" error={errors.newPassword} hint="Mínimo de 8 caracteres">
        <Input
          id="newPassword"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
        />
      </FormField>

      <FormField label="Confirmar nova senha" htmlFor="confirmPassword" error={errors.confirmPassword}>
        <Input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
      </FormField>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" disabled={loading}>
          {loading && <LoaderCircle className="animate-spin" />}
          Alterar senha
        </Button>
      </div>
    </form>
  )
}
