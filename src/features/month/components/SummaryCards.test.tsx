import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { formatMoney } from '@/lib/format'
import { makeInvoice, makePayment } from '@/test/factories'
import { resetStore } from '@/test/store'
import { SummaryCards } from './SummaryCards'

const november = { year: 2026, month: 11 }

/**
 * O Intl coloca um espaço especial (não separável) depois do "R$".
 * O getByText troca esse espaço por um espaço comum no texto da tela,
 * então o valor esperado precisa passar pela mesma troca.
 */
const money = (value: number) => formatMoney(value).replace(/\s/g, ' ')

beforeEach(() => {
  resetStore({ selectedMonth: november, report: null })
})

describe('SummaryCards', () => {
  it('mostra saldo inicial, entradas, saídas e a sobra para o próximo mês', () => {
    resetStore({
      selectedMonth: november,
      report: null,
      invoices: [
        makeInvoice({ value: 1920, dueDate: '2026-10-01', isPaid: true }),
        makeInvoice({ value: 1000, dueDate: '2026-11-05', isPaid: true }),
        makeInvoice({ value: 500, dueDate: '2026-11-15', isPaid: false }),
      ],
      payments: [
        makePayment({ value: 4200, dayOfPayment: '2026-10-05' }),
        makePayment({ value: 3000, dayOfPayment: '2026-11-05' }),
      ],
    })

    render(<SummaryCards />)

    expect(screen.getByText('Saldo inicial')).toBeInTheDocument()
    expect(screen.getByText(money(2280))).toBeInTheDocument() // veio de outubro
    expect(screen.getByText(money(3000))).toBeInTheDocument() // entrou
    expect(screen.getByText(money(1000))).toBeInTheDocument() // saiu (pagas)
    expect(screen.getByText(money(500))).toBeInTheDocument() // a pagar
    expect(screen.getByText('Sobra para dezembro')).toBeInTheDocument()
    expect(screen.getByText(money(3780))).toBeInTheDocument() // 2.280 + 3.000 − 1.500
  })

  it('avisa que o próximo mês começa negativo', () => {
    resetStore({
      selectedMonth: november,
      report: null,
      invoices: [makeInvoice({ value: 5000, dueDate: '2026-11-10' })],
      payments: [makePayment({ value: 1000, dayOfPayment: '2026-11-05' })],
    })

    render(<SummaryCards />)

    expect(screen.getByText(money(-4000))).toBeInTheDocument()
    expect(screen.getByText('Dezembro começa negativo')).toBeInTheDocument()
  })
})
