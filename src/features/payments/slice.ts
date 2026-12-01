import type { AppSlice } from '@/app/store'
import { paymentsApi } from './api'
import type { Payment, PaymentInput, PaymentPatch } from './types'

export type PaymentsSlice = {
  payments: Payment[]
  paymentsLoading: boolean
  fetchPayments: () => Promise<void>
  createPayment: (input: PaymentInput) => Promise<Payment>
  updatePayment: (id: number, input: PaymentInput) => Promise<Payment>
  patchPayment: (id: number, changes: PaymentPatch) => Promise<Payment>
  deletePayment: (id: number) => Promise<void>
  resetPayments: () => void
}

function sortByDate(list: Payment[]) {
  return [...list].sort((a, b) => a.dayOfPayment.localeCompare(b.dayOfPayment) || a.id - b.id)
}

function replace(list: Payment[], payment: Payment) {
  return sortByDate(list.map((item) => (item.id === payment.id ? payment : item)))
}

export const createPaymentsSlice: AppSlice<PaymentsSlice> = (set, get) => ({
  payments: [],
  paymentsLoading: false,

  fetchPayments: async () => {
    set({ paymentsLoading: true })
    try {
      const payments = await paymentsApi.list()
      set({ payments: sortByDate(payments) })
    } finally {
      set({ paymentsLoading: false })
    }
  },

  createPayment: async (input) => {
    const created = await paymentsApi.create(input)
    set({ payments: sortByDate([...get().payments, created]) })
    void get().fetchReport()
    return created
  },

  updatePayment: async (id, input) => {
    const updated = await paymentsApi.update(id, input)
    set({ payments: replace(get().payments, updated) })
    void get().fetchReport()
    return updated
  },

  patchPayment: async (id, changes) => {
    const updated = await paymentsApi.patch(id, changes)
    set({ payments: replace(get().payments, updated) })
    void get().fetchReport()
    return updated
  },

  deletePayment: async (id) => {
    await paymentsApi.remove(id)
    set({ payments: get().payments.filter((payment) => payment.id !== id) })
    void get().fetchReport()
  },

  resetPayments: () => set({ payments: [], paymentsLoading: false }),
})
