import type { Invoice } from '@/features/invoices/types'
import type { Payment } from '@/features/payments/types'
import { isInMonth, roundMoney, splitIso, toIso, type YearMonth } from '@/lib/format'
import type { Period } from '../types'

export type PeriodColumnData = {
  period: Period
  invoices: Invoice[]
  payments: Payment[]
  invoiceTotal: number
  paymentTotal: number
  balance: number
}

export function isDayInPeriod(iso: string, period: Period) {
  const { day } = splitIso(iso)
  return day >= period.startDay && day <= period.endDay
}

/**
 * Distribui as faturas (pelo vencimento) e os pagamentos (pela data)
 * entre os períodos do mês. É a mesma regra do PeriodService no backend.
 */
export function distributeByPeriod(invoices: Invoice[], payments: Payment[], periods: Period[], ym: YearMonth) {
  const monthInvoices = invoices.filter((invoice) => isInMonth(invoice.dueDate, ym))
  const monthPayments = payments.filter((payment) => isInMonth(payment.dayOfPayment, ym))

  const columns: PeriodColumnData[] = periods.map((period) => {
    const periodInvoices = monthInvoices.filter((invoice) => isDayInPeriod(invoice.dueDate, period))
    const periodPayments = monthPayments.filter((payment) => isDayInPeriod(payment.dayOfPayment, period))
    const invoiceTotal = roundMoney(periodInvoices.reduce((sum, i) => sum + i.value, 0))
    const paymentTotal = roundMoney(periodPayments.reduce((sum, p) => sum + p.value, 0))

    return {
      period,
      invoices: periodInvoices,
      payments: periodPayments,
      invoiceTotal,
      paymentTotal,
      balance: roundMoney(paymentTotal - invoiceTotal),
    }
  })

  const unassigned = monthInvoices.filter((invoice) => !periods.some((period) => isDayInPeriod(invoice.dueDate, period)))

  return { columns, unassigned, monthInvoices }
}

/**
 * Nova data de vencimento ao soltar uma fatura em um período:
 * o primeiro dia do período. Devolve null se ela já está nesse período.
 */
export function getDropDueDate(invoice: Invoice, target: Period): string | null {
  if (isDayInPeriod(invoice.dueDate, target)) return null
  return toIso(target.year, target.month, target.startDay)
}

/**
 * Vencimento sugerido ao criar uma fatura direto em um período:
 * hoje, se hoje estiver dentro do período; senão, o primeiro dia dele.
 */
export function getPeriodDefaultDueDate(period: Period, today: string): string {
  const { year, month } = splitIso(today)
  if (year === period.year && month === period.month && isDayInPeriod(today, period)) {
    return today
  }
  return toIso(period.year, period.month, period.startDay)
}
