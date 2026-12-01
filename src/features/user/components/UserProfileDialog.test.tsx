import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { resetStore } from '@/test/store'
import { UserProfileDialog } from './UserProfileDialog'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const updateProfile = vi.fn()
const changePassword = vi.fn()
const onOpenChange = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  resetStore({
    profile: { id: 1, userName: 'Lucas Marques', userEmail: 'lucas@gmail.com' },
    updateProfile,
    changePassword,
  })
})

function setup() {
  // o Radix bloqueia pointer-events fora do modal; o teste precisa clicar mesmo assim
  const user = userEvent.setup({ pointerEventsCheck: 0 })
  render(<UserProfileDialog open onOpenChange={onOpenChange} />)
  return user
}

describe('UserProfileDialog', () => {
  it('abre com os dados atuais do usuário', () => {
    setup()
    expect(screen.getByLabelText('Nome')).toHaveValue('Lucas Marques')
    expect(screen.getByLabelText('Email')).toHaveValue('lucas@gmail.com')
  })

  it('fecha no X', async () => {
    const user = setup()
    await user.click(screen.getByRole('button', { name: 'Fechar' }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('fecha com Esc', async () => {
    const user = setup()
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('fecha ao clicar fora (no fundo escuro)', async () => {
    const user = setup()
    const overlay = document.querySelector('[data-slot="dialog-overlay"]')
    expect(overlay).not.toBeNull()

    await user.click(overlay as Element)

    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('no PATCH envia só o campo que mudou', async () => {
    updateProfile.mockResolvedValue(undefined)
    const user = setup()

    await user.clear(screen.getByLabelText('Nome'))
    await user.type(screen.getByLabelText('Nome'), 'Lucas F. Marques')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(updateProfile).toHaveBeenCalledWith({ userName: 'Lucas F. Marques' })
  })

  it('não troca a senha se a confirmação não confere', async () => {
    const user = setup()
    await user.click(screen.getByRole('button', { name: /Senha/ }))

    await user.type(screen.getByLabelText('Senha atual'), '12345678')
    await user.type(screen.getByLabelText('Nova senha'), 'novaSenha123')
    await user.type(screen.getByLabelText('Confirmar nova senha'), 'outraSenha123')
    await user.click(screen.getByRole('button', { name: 'Alterar senha' }))

    expect(screen.getByText('As senhas não conferem')).toBeInTheDocument()
    expect(changePassword).not.toHaveBeenCalled()
  })

  it('troca a senha quando os campos estão certos', async () => {
    changePassword.mockResolvedValue(undefined)
    const user = setup()
    await user.click(screen.getByRole('button', { name: /Senha/ }))

    await user.type(screen.getByLabelText('Senha atual'), '12345678')
    await user.type(screen.getByLabelText('Nova senha'), 'novaSenha123')
    await user.type(screen.getByLabelText('Confirmar nova senha'), 'novaSenha123')
    await user.click(screen.getByRole('button', { name: 'Alterar senha' }))

    expect(changePassword).toHaveBeenCalledWith({ currentPassword: '12345678', newPassword: 'novaSenha123' })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})
