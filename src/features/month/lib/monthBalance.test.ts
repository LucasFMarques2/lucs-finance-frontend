import { describe, expect, it } from 'vitest'

import { makeInvoice, makePayment } from '@/test/factories'
import { computeCarryIn, computeLocalSummary, computeMonthBalance } from './monthBalance'

const november = { year: 2026, month: 11 }

const invoices = [
  // outubro: 1.920 em faturas
  makeInvoice({ name: 'Aluguel', value: 1800, dueDate: '2026-10-01', isPaid: true }),
  makeInvoice({ name: 'Internet', value: 120, dueDate: '2026-10-10', isPaid: true }),
  // novembro: 1.500 em faturas, 1.000 pagas
  makeInvoice({ name: 'Aluguel', value: 1000, dueDate: '2026-11-05', isPaid: true }),
  makeInvoice({ name: 'Cartão', value: 500, dueDate: '2026-11-15', isPaid: false }),
  // dezembro: não entra em nada de novembro
  makeInvoice({ name: 'Aluguel', value: 1000, dueDate: '2026-12-05' }),
]

const payments = [
  makePayment({ value: 4200, dayOfPayment: '2026-10-05' }),
  makePayment({ value: 3000, dayOfPayment: '2026-11-05' }),
  makePayment({ value: 999, dayOfPayment: '2026-12-05' }),
]

describe('computeCarryIn', () => {
  it('leva para o mês a sobra dos meses anteriores', () => {
    // outubro: 4.200 entrou − 1.920 de faturas
    expect(computeCarryIn(invoices, payments, november)).toBe(2280)
  })

  it('acumula vários meses', () => {
    // outubro (+2.280) + novembro (3.000 − 1.500)
    expect(computeCarryIn(invoices, payments, { year: 2026, month: 12 })).toBe(3780)
  })

  it('começa em zero no primeiro mês com dados', () => {
    expect(computeCarryIn(invoices, payments, { year: 2026, month: 10 })).toBe(0)
  })

  it('fica negativo quando faltou dinheiro', () => {
    const debts = [makeInvoice({ value: 5000, dueDate: '2026-10-10' })]
    const income = [makePayment({ value: 1000, dayOfPayment: '2026-10-05' })]

    expect(computeCarryIn(debts, income, november)).toBe(-4000)
  })
})

describe('computeLocalSummary', () => {
  it('calcula o mesmo resumo do backend com os dados locais', () => {
    expect(computeLocalSummary(invoices, payments, november)).toEqual({
      invoiceCount: 2,
      invoiceTotal: 1500,
      balanceCount: 1,
      balanceTotal: 3000,
      totalOut: 1000,
      totalIn: 3000,
      result: 2000,
    })
  })
})

describe('computeMonthBalance', () => {
  it('soma o saldo inicial ao que entrou e tira todas as faturas do mês', () => {
    const balance = computeMonthBalance(invoices, payments, november)

    expect(balance).toMatchObject({
      carryIn: 2280,
      income: 3000,
      paid: 1000,
      paidCount: 1,
      pending: 500,
      pendingCount: 1,
      invoiceTotal: 1500,
      // 2.280 + 3.000 − 1.500
      closing: 3780,
    })
  })

  it('o próximo mês começa negativo quando faltou', () => {
    const debts = [makeInvoice({ value: 5000, dueDate: '2026-11-10' })]
    const income = [makePayment({ value: 1000, dayOfPayment: '2026-11-05' })]

    expect(computeMonthBalance(debts, income, november).closing).toBe(-4000)
  })

  it('usa o resumo do backend quando ele já foi carregado', () => {
    const summary = {
      invoiceCount: 1,
      invoiceTotal: 800,
      balanceCount: 1,
      balanceTotal: 2000,
      totalOut: 300,
      totalIn: 2000,
      result: 1700,
    }

    const balance = computeMonthBalance(invoices, payments, november, summary)

    expect(balance.income).toBe(2000)
    expect(balance.paid).toBe(300)
    expect(balance.pending).toBe(500)
    expect(balance.closing).toBe(2280 + 2000 - 800)
  })
})
