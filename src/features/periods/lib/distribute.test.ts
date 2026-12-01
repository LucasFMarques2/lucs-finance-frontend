import { describe, expect, it } from 'vitest'

import { makeInvoice, makePayment, makePeriod } from '@/test/factories'
import { distributeByPeriod, getDropDueDate, getPeriodDefaultDueDate, isDayInPeriod } from './distribute'

const november = { year: 2026, month: 11 }
const first = makePeriod({ startDay: 2, endDay: 13 })
const second = makePeriod({ startDay: 14, endDay: 20 })

describe('isDayInPeriod', () => {
  it('considera o primeiro e o último dia como parte do período', () => {
    expect(isDayInPeriod('2026-11-02', first)).toBe(true)
    expect(isDayInPeriod('2026-11-13', first)).toBe(true)
    expect(isDayInPeriod('2026-11-14', first)).toBe(false)
    expect(isDayInPeriod('2026-11-01', first)).toBe(false)
  })
})

describe('distributeByPeriod', () => {
  const day6 = makeInvoice({ name: 'Internet', value: 120, dueDate: '2026-11-06' })
  const day14 = makeInvoice({ name: 'Cartão', value: 950.4, dueDate: '2026-11-14' })
  const day28 = makeInvoice({ name: 'Streaming', value: 55.9, dueDate: '2026-11-28' })
  const otherMonth = makeInvoice({ name: 'Aluguel', dueDate: '2026-12-06' })
  const salary = makePayment({ value: 4200, dayOfPayment: '2026-11-05' })

  const result = distributeByPeriod([day6, day14, day28, otherMonth], [salary], [first, second], november)

  it('coloca cada fatura no período do seu vencimento', () => {
    expect(result.columns[0].invoices).toEqual([day6])
    expect(result.columns[1].invoices).toEqual([day14])
  })

  it('separa as faturas que não caem em nenhum período', () => {
    expect(result.unassigned).toEqual([day28])
  })

  it('ignora faturas de outros meses', () => {
    expect(result.monthInvoices).not.toContain(otherMonth)
  })

  it('coloca os pagamentos no período pela data', () => {
    expect(result.columns[0].payments).toEqual([salary])
    expect(result.columns[1].payments).toEqual([])
  })

  it('calcula os totais e o saldo de cada período', () => {
    expect(result.columns[0]).toMatchObject({ invoiceTotal: 120, paymentTotal: 4200, balance: 4080 })
    expect(result.columns[1]).toMatchObject({ invoiceTotal: 950.4, paymentTotal: 0, balance: -950.4 })
  })
})

describe('getDropDueDate', () => {
  it('muda o vencimento para o primeiro dia do período de destino', () => {
    const invoice = makeInvoice({ dueDate: '2026-11-06' })
    expect(getDropDueDate(invoice, second)).toBe('2026-11-14')
  })

  it('não muda nada se a fatura já está no período', () => {
    const invoice = makeInvoice({ dueDate: '2026-11-06' })
    expect(getDropDueDate(invoice, first)).toBeNull()
  })

  it('funciona ao mover para um período anterior', () => {
    const invoice = makeInvoice({ dueDate: '2026-11-18' })
    expect(getDropDueDate(invoice, first)).toBe('2026-11-02')
  })
})

describe('getPeriodDefaultDueDate', () => {
  it('sugere hoje quando hoje está dentro do período', () => {
    expect(getPeriodDefaultDueDate(first, '2026-11-08')).toBe('2026-11-08')
  })

  it('sugere o primeiro dia quando hoje está fora do período', () => {
    expect(getPeriodDefaultDueDate(second, '2026-11-08')).toBe('2026-11-14')
  })

  it('sugere o primeiro dia quando o período é de outro mês', () => {
    expect(getPeriodDefaultDueDate(first, '2026-12-05')).toBe('2026-11-02')
  })
})
