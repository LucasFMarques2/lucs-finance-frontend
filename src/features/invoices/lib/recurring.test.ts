import { describe, expect, it } from 'vitest'

import { makeInvoice } from '@/test/factories'
import { diffInvoice, projectedToInput, withRecurringInvoices } from './recurring'

const dec = { year: 2026, month: 12 }

describe('withRecurringInvoices', () => {
  it('repete a fatura fixa no mês seguinte, no mesmo dia e pendente', () => {
    const rent = makeInvoice({ id: 14, name: 'Aluguel', dueDate: '2026-11-10', fixedInvoice: true, isPaid: true })
    const result = withRecurringInvoices([rent], dec)

    expect(result).toHaveLength(2)
    expect(result[1]).toMatchObject({ name: 'Aluguel', dueDate: '2026-12-10', isPaid: false, projected: true })
    expect(result[1].id).toBeLessThan(0)
  })

  it('preenche todos os meses até o selecionado', () => {
    const rent = makeInvoice({ name: 'Aluguel', dueDate: '2026-10-05', fixedInvoice: true })
    const dates = withRecurringInvoices([rent], dec).map((i) => i.dueDate)
    expect(dates).toEqual(['2026-10-05', '2026-11-05', '2026-12-05'])
  })

  it('usa o último dia quando o mês é mais curto', () => {
    const rent = makeInvoice({ name: 'Aluguel', dueDate: '2027-01-31', fixedInvoice: true })
    const result = withRecurringInvoices([rent], { year: 2027, month: 2 })
    expect(result[1].dueDate).toBe('2027-02-28')
  })

  it('não repete fatura que não é fixa', () => {
    const one = makeInvoice({ dueDate: '2026-11-10', fixedInvoice: false })
    expect(withRecurringInvoices([one], dec)).toHaveLength(1)
  })

  it('não duplica quando o mês já tem o lançamento real', () => {
    const nov = makeInvoice({ name: 'Aluguel', dueDate: '2026-11-10', fixedInvoice: true })
    const decReal = makeInvoice({ name: 'aluguel ', dueDate: '2026-12-12', fixedInvoice: true })
    expect(withRecurringInvoices([nov, decReal], dec)).toHaveLength(2)
  })

  it('para de repetir quando o último lançamento deixou de ser fixo', () => {
    const nov = makeInvoice({ name: 'Aluguel', dueDate: '2026-11-10', fixedInvoice: false })
    const oct = makeInvoice({ name: 'Aluguel', dueDate: '2026-10-10', fixedInvoice: true })
    expect(withRecurringInvoices([oct, nov], dec)).toHaveLength(2)
  })

  it('não cria nada em meses anteriores à fatura', () => {
    const rent = makeInvoice({ name: 'Aluguel', dueDate: '2026-12-10', fixedInvoice: true })
    expect(withRecurringInvoices([rent], { year: 2026, month: 11 })).toHaveLength(1)
  })
})

describe('projectedToInput', () => {
  it('monta o POST da fatura prevista com as mudanças', () => {
    const projected = makeInvoice({ name: 'Aluguel', value: 1800, dueDate: '2026-12-10', fixedInvoice: true, projected: true })
    expect(projectedToInput(projected, { isPaid: true })).toEqual({
      name: 'Aluguel',
      value: 1800,
      dueDate: '2026-12-10',
      numberInstallments: 0,
      fixedInvoice: true,
      isPaid: true,
    })
  })
})

describe('diffInvoice', () => {
  it('devolve só os campos alterados', () => {
    const invoice = makeInvoice({ name: 'Aluguel', value: 1800, dueDate: '2026-11-30' })
    const input = { ...projectedToInput(invoice), fixedInvoice: invoice.fixedInvoice, value: 1900 }
    expect(diffInvoice(invoice, input)).toEqual({ value: 1900 })
  })
})
