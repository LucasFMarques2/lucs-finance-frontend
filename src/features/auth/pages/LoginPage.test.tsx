import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { makeAxiosError } from '@/test/factories'
import { resetStore } from '@/test/store'
import { LoginPage } from './LoginPage'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<p>Página inicial</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

const login = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  resetStore({ token: null, login })
})

describe('LoginPage', () => {
  it('envia email e senha e vai para a página inicial', async () => {
    login.mockResolvedValue(undefined)
    const user = userEvent.setup()
    renderLogin()

    await user.type(screen.getByLabelText('Email'), 'lucas@gmail.com')
    await user.type(screen.getByLabelText('Senha'), '12345678')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(login).toHaveBeenCalledWith({ email: 'lucas@gmail.com', password: '12345678' })
    expect(await screen.findByText('Página inicial')).toBeInTheDocument()
  })

  it('mostra a mensagem que o backend mandou quando o login falha', async () => {
    login.mockRejectedValue(makeAxiosError(401, { title: 'Unauthorized', detail: 'Email ou senha inválidos' }))
    const user = userEvent.setup()
    renderLogin()

    await user.type(screen.getByLabelText('Email'), 'lucas@gmail.com')
    await user.type(screen.getByLabelText('Senha'), 'errada123')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(toast.error).toHaveBeenCalledWith('Email ou senha inválidos')
    expect(screen.queryByText('Página inicial')).not.toBeInTheDocument()
  })

  it('mostra o aviso de servidor ligando quando o Render ainda está subindo', async () => {
    login.mockRejectedValue(makeAxiosError(503, undefined))
    const user = userEvent.setup()
    renderLogin()

    await user.type(screen.getByLabelText('Email'), 'lucas@gmail.com')
    await user.type(screen.getByLabelText('Senha'), '12345678')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('servidor está ligando'))
  })

  it('tem link para criar conta', () => {
    renderLogin()
    expect(screen.getByRole('link', { name: 'Criar conta' })).toHaveAttribute('href', '/cadastro')
  })
})
