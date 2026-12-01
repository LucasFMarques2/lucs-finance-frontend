import { useEffect } from 'react'
import { toast } from 'sonner'

import { parseApiError } from '@/lib/errors'
import { useAppStore } from './store'

function notify(error: unknown) {
  const parsed = parseApiError(error)
  if (parsed.status === 401 || parsed.status === 403) return
  toast.error(parsed.message, { id: 'load-error' })
}

export function useAppData() {
  const fetchProfile = useAppStore((s) => s.fetchProfile)
  const fetchInvoices = useAppStore((s) => s.fetchInvoices)
  const fetchPayments = useAppStore((s) => s.fetchPayments)
  const fetchPeriods = useAppStore((s) => s.fetchPeriods)
  const fetchReport = useAppStore((s) => s.fetchReport)
  const year = useAppStore((s) => s.selectedMonth.year)
  const month = useAppStore((s) => s.selectedMonth.month)

  useEffect(() => {
    Promise.all([fetchProfile(), fetchInvoices(), fetchPayments()]).catch(notify)
  }, [fetchProfile, fetchInvoices, fetchPayments])

  useEffect(() => {
    fetchPeriods().catch(notify)
    void fetchReport()
  }, [year, month, fetchPeriods, fetchReport])
}
