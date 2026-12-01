import type { Invoice } from '@/features/invoices/types'
import type { Payment } from '@/features/payments/types'
import { isInMonth, monthKey, monthKeyOfIso, roundMoney, type YearMonth } from '@/lib/format'
import type { FinancialSummary } from '../types'

/**
 * Saldo que vem dos meses anteriores (sobra ou falta acumulada).
 *
 * Para cada mês antes do selecionado: entrou (pagamentos) − faturas do mês.
 * Se sobrou, o mês seguinte começa positivo. Se faltou, começa negativo.
 * As faturas entram pelo valor total, pagas ou não, porque são contas do mês.
 */
export function computeCarryIn(invoices: Invoice[], payments: Payment[], ym: YearMonth): number {
  const target = monthKey(ym)
  let total = 0

  for (const payment of payments) {
    if (monthKeyOfIso(payment.dayOfPayment) < target) total += payment.value
  }
  for (const invoice of invoices) {
    if (monthKeyOfIso(invoice.dueDate) < target) total -= invoice.value
  }

  return roundMoney(total)
}

/** Mesmo cálculo do FinancialSummary do backend, feito com os dados locais. */
export function computeLocalSummary(invoices: Invoice[], payments: Payment[], ym: YearMonth): FinancialSummary {
  const monthInvoices = invoices.filter((invoice) => isInMonth(invoice.dueDate, ym))
  const monthPayments = payments.filter((payment) => isInMonth(payment.dayOfPayment, ym))

  const invoiceTotal = roundMoney(monthInvoices.reduce((sum, i) => sum + i.value, 0))
  const totalOut = roundMoney(monthInvoices.filter((i) => i.isPaid).reduce((sum, i) => sum + i.value, 0))
  const totalIn = roundMoney(monthPayments.reduce((sum, p) => sum + p.value, 0))

  return {
    invoiceCount: monthInvoices.length,
    invoiceTotal,
    balanceCount: monthPayments.length,
    balanceTotal: totalIn,
    totalOut,
    totalIn,
    result: roundMoney(totalIn - totalOut),
  }
}

export type MonthBalance = {
  /** veio do mês anterior */
  carryIn: number
  /** entrou no mês */
  income: number
  incomeCount: number
  /** faturas pagas */
  paid: number
  paidCount: number
  /** faturas ainda não pagas */
  pending: number
  pendingCount: number
  invoiceTotal: number
  /** sobra (ou falta) que vai para o próximo mês */
  closing: number
}

export function computeMonthBalance(
  invoices: Invoice[],
  payments: Payment[],
  ym: YearMonth,
  summary?: FinancialSummary | null,
): MonthBalance {
  const s = summary ?? computeLocalSummary(invoices, payments, ym)
  const monthInvoices = invoices.filter((invoice) => isInMonth(invoice.dueDate, ym))
  const paidCount = monthInvoices.filter((invoice) => invoice.isPaid).length
  const carryIn = computeCarryIn(invoices, payments, ym)

  return {
    carryIn,
    income: s.totalIn,
    incomeCount: s.balanceCount,
    paid: s.totalOut,
    paidCount,
    pending: roundMoney(s.invoiceTotal - s.totalOut),
    pendingCount: monthInvoices.length - paidCount,
    invoiceTotal: s.invoiceTotal,
    closing: roundMoney(carryIn + s.totalIn - s.invoiceTotal),
  }
}
