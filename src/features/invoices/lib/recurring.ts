import { daysInMonth, monthKey, monthKeyOfIso, shiftMonth, splitIso, toIso, type YearMonth } from '@/lib/format'
import type { Invoice, InvoiceInput } from '../types'

const MAX_MONTHS_AHEAD = 120

function seriesKey(invoice: Invoice) {
  return invoice.name.trim().toLowerCase()
}

/**
 * Faturas fixas se repetem todo mês.
 *
 * Para cada conta (agrupada pelo nome), pega o último lançamento real.
 * Se ele for fixo, cria uma "prevista" em cada mês seguinte até `until`,
 * no mesmo dia (ou no último dia do mês, se ele for mais curto).
 *
 * A prevista não existe no banco: quando o usuário mexe nela (marca como paga,
 * edita ou arrasta), ela vira uma fatura de verdade via POST. Aí ela passa a ser
 * o último lançamento e os meses seguintes continuam a partir dela.
 * Para parar a repetição, basta desmarcar "Fatura fixa" no último lançamento.
 */
export function withRecurringInvoices(invoices: Invoice[], until: YearMonth): Invoice[] {
  const latest = new Map<string, Invoice>()
  for (const invoice of invoices) {
    const key = seriesKey(invoice)
    const current = latest.get(key)
    if (!current || invoice.dueDate > current.dueDate || (invoice.dueDate === current.dueDate && invoice.id > current.id)) {
      latest.set(key, invoice)
    }
  }

  const untilKey = monthKey(until)
  const projected: Invoice[] = []

  for (const source of latest.values()) {
    if (!source.fixedInvoice || monthKeyOfIso(source.dueDate) >= untilKey) continue

    const { year, month, day } = splitIso(source.dueDate)
    for (let step = 1; step <= MAX_MONTHS_AHEAD; step++) {
      const ym = shiftMonth({ year, month }, step)
      if (monthKey(ym) > untilKey) break

      projected.push({
        ...source,
        id: -(source.id * 1000 + step),
        dueDate: toIso(ym.year, ym.month, Math.min(day, daysInMonth(ym))),
        isPaid: false,
        projected: true,
      })
    }
  }

  return projected.length === 0 ? invoices : [...invoices, ...projected]
}

/** Dados para transformar uma fatura prevista em fatura de verdade. */
export function projectedToInput(invoice: Invoice, changes: Partial<InvoiceInput> = {}): InvoiceInput {
  return {
    name: invoice.name,
    value: invoice.value,
    dueDate: invoice.dueDate,
    numberInstallments: invoice.numberInstallments ?? 0,
    fixedInvoice: true,
    isPaid: invoice.isPaid,
    ...changes,
  }
}

/** Só os campos que mudaram, para mandar no PATCH. */
export function diffInvoice(invoice: Invoice, input: InvoiceInput): Partial<InvoiceInput> {
  const changes: Partial<InvoiceInput> = {}
  if (input.name !== invoice.name) changes.name = input.name
  if (input.value !== invoice.value) changes.value = input.value
  if (input.dueDate !== invoice.dueDate) changes.dueDate = input.dueDate
  if (input.numberInstallments !== (invoice.numberInstallments ?? 0)) changes.numberInstallments = input.numberInstallments
  if (input.fixedInvoice !== invoice.fixedInvoice) changes.fixedInvoice = input.fixedInvoice
  if (input.isPaid !== invoice.isPaid) changes.isPaid = input.isPaid
  return changes
}
