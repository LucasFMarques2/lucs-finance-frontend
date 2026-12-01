import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { makeAxiosError, makeInvoice } from '@/test/factories'
import { resetStore } from '@/test/store'
import { InvoiceFormDialog } from './InvoiceFormDialog'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const createInvoice = vi.fn()
const patchInvoice = vi.fn()
const confirmProjected = vi.fn()
const onOpenChange = vi.fn()

beforeEach(() => {
  vi.clearAllMocks()
  resetStore({ createInvoice, patchInvoice, confirmProjected })
})

describe('InvoiceFormDialog', () => {
  it('cria uma fatura com os valores convertidos', async () => {
    createInvoice.mockResolvedValue(makeInvoice())
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(<InvoiceFormDialog open onOpenChange={onOpenChange} defaultDueDate="2026-11-01" />)

    await user.type(screen.getByLabelText('Nome'), 'Internet')
    await user.type(screen.getByLabelText('Valor (R$)'), '150.5')
    fireEvent.change(screen.getByLabelText('Vencimento'), { target: { value: '2026-12-06' } })
    await user.click(screen.getByLabelText('Já está paga'))
    await user.click(screen.getByRole('button', { name: 'Criar fatura' }))

    expect(createInvoice).toHaveBeenCalledWith({
      name: 'Internet',
      value: 150.5,
      dueDate: '2026-12-06',
      numberInstallments: 0,
      fixedInvoice: false,
      isPaid: true,
    })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('usa a data padrão quando o usuário não escolhe outra', () => {
    render(<InvoiceFormDialog open onOpenChange={onOpenChange} defaultDueDate="2026-11-01" />)
    expect(screen.getByLabelText('Vencimento')).toHaveValue('2026-11-01')
  })

  it('edita uma fatura existente mandando só o que mudou (PATCH)', async () => {
    const invoice = makeInvoice({ id: 7, name: 'Aluguel', value: 1800, dueDate: '2026-11-05', fixedInvoice: true })
    patchInvoice.mockResolvedValue(invoice)
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(<InvoiceFormDialog open onOpenChange={onOpenChange} invoice={invoice} />)

    expect(screen.getByText('Editar fatura')).toBeInTheDocument()
    await user.clear(screen.getByLabelText('Valor (R$)'))
    await user.type(screen.getByLabelText('Valor (R$)'), '1900')
    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(patchInvoice).toHaveBeenCalledWith(7, { value: 1900 })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('não chama a API quando nada mudou', async () => {
    const invoice = makeInvoice({ id: 7, name: 'Aluguel' })
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(<InvoiceFormDialog open onOpenChange={onOpenChange} invoice={invoice} />)

    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(patchInvoice).not.toHaveBeenCalled()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('salvar uma fatura fixa prevista cria a fatura do mês', async () => {
    const invoice = makeInvoice({ id: -7001, name: 'Aluguel', dueDate: '2026-12-05', fixedInvoice: true, projected: true })
    confirmProjected.mockResolvedValue(invoice)
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(<InvoiceFormDialog open onOpenChange={onOpenChange} invoice={invoice} />)

    await user.click(screen.getByRole('button', { name: 'Salvar' }))

    expect(confirmProjected).toHaveBeenCalledWith(invoice, expect.objectContaining({ name: 'Aluguel', dueDate: '2026-12-05' }))
    expect(patchInvoice).not.toHaveBeenCalled()
  })

  it('mostra o erro de validação do backend embaixo do campo', async () => {
    createInvoice.mockRejectedValue(
      makeAxiosError(400, { detail: 'Dados inválidos', errors: { value: 'O valor não pode ser menor que zero' } }),
    )
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    render(<InvoiceFormDialog open onOpenChange={onOpenChange} defaultDueDate="2026-11-01" />)

    await user.type(screen.getByLabelText('Nome'), 'Internet')
    await user.type(screen.getByLabelText('Valor (R$)'), '10')
    await user.click(screen.getByRole('button', { name: 'Criar fatura' }))

    expect(await screen.findByText('O valor não pode ser menor que zero')).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
  })
})
