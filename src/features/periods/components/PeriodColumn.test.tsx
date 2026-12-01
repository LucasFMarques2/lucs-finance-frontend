import { DndContext } from '@dnd-kit/core'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { makeInvoice, makePeriod } from '@/test/factories'
import { distributeByPeriod } from '../lib/distribute'
import { PeriodColumn } from './PeriodColumn'

const period = makePeriod({ startDay: 2, endDay: 13 })

const internet = makeInvoice({ name: 'Internet', dueDate: '2026-11-06' })

function renderColumn(invoices = [internet]) {
  const { columns } = distributeByPeriod(invoices, [], [period], { year: 2026, month: 11 })
  const handlers = { onEdit: vi.fn(), onDelete: vi.fn(), onAddInvoice: vi.fn(), onEditInvoice: vi.fn() }

  render(
    <DndContext>
      <PeriodColumn data={columns[0]} {...handlers} />
    </DndContext>,
  )
  return handlers
}

describe('PeriodColumn', () => {
  it('mostra o intervalo e as faturas do período', () => {
    renderColumn()
    expect(screen.getByText('02 – 13 nov')).toBeInTheDocument()
    expect(screen.getByText('Internet')).toBeInTheDocument()
  })

  it('o botão "Adicionar fatura" avisa qual período foi escolhido', async () => {
    const user = userEvent.setup()
    const { onAddInvoice } = renderColumn()

    await user.click(screen.getByRole('button', { name: /Adicionar fatura/ }))

    expect(onAddInvoice).toHaveBeenCalledWith(period)
  })

  it('mostra o botão mesmo com o período vazio', () => {
    renderColumn([])
    expect(screen.getByRole('button', { name: /Adicionar fatura/ })).toBeInTheDocument()
  })

  it('editar e excluir chamam as ações com o período', async () => {
    const user = userEvent.setup()
    const { onEdit, onDelete } = renderColumn()

    await user.click(screen.getByTitle('Editar período'))
    await user.click(screen.getByTitle('Excluir período'))

    expect(onEdit).toHaveBeenCalledWith(period)
    expect(onDelete).toHaveBeenCalledWith(period)
  })

  it('o lápis do card abre a edição daquela fatura', async () => {
    const user = userEvent.setup()
    const { onEditInvoice } = renderColumn()

    await user.click(screen.getByRole('button', { name: 'Editar Internet' }))

    expect(onEditInvoice).toHaveBeenCalledWith(internet)
  })

  it('o botão de adicionar fica antes das faturas', () => {
    renderColumn()
    const add = screen.getByRole('button', { name: /Adicionar fatura/ })
    const card = screen.getByText('Internet')
    expect(add.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
