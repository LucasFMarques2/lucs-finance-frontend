import { useMemo } from 'react'

import { useAppStore } from '@/app/store'
import { withRecurringInvoices } from './lib/recurring'

/** Faturas reais + as fixas previstas até o mês selecionado. */
export function useInvoicesWithRecurring() {
  const invoices = useAppStore((s) => s.invoices)
  const selectedMonth = useAppStore((s) => s.selectedMonth)
  return useMemo(() => withRecurringInvoices(invoices, selectedMonth), [invoices, selectedMonth])
}
