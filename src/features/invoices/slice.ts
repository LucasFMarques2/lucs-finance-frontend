import type { AppSlice } from '@/app/store'
import { invoicesApi } from './api'
import { projectedToInput } from './lib/recurring'
import type { Invoice, InvoiceInput, InvoicePatch } from './types'

export type InvoicesSlice = {
  invoices: Invoice[]
  invoicesLoading: boolean
  fetchInvoices: () => Promise<void>
  createInvoice: (input: InvoiceInput) => Promise<Invoice>
  updateInvoice: (id: number, input: InvoiceInput) => Promise<Invoice>
  patchInvoice: (id: number, changes: InvoicePatch) => Promise<Invoice>
  /** Usado no arrastar e soltar: muda a data na hora e desfaz se a API recusar. */
  moveInvoice: (id: number, dueDate: string) => Promise<Invoice>
  /** Fatura prevista (fixa) vira uma fatura de verdade com as mudanças. */
  confirmProjected: (invoice: Invoice, changes?: InvoicePatch) => Promise<Invoice>
  deleteInvoice: (id: number) => Promise<void>
  resetInvoices: () => void
}

function sortByDueDate(list: Invoice[]) {
  return [...list].sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.id - b.id)
}

function replace(list: Invoice[], invoice: Invoice) {
  return sortByDueDate(list.map((item) => (item.id === invoice.id ? invoice : item)))
}

export const createInvoicesSlice: AppSlice<InvoicesSlice> = (set, get) => ({
  invoices: [],
  invoicesLoading: false,

  fetchInvoices: async () => {
    set({ invoicesLoading: true })
    try {
      const invoices = await invoicesApi.list()
      set({ invoices: sortByDueDate(invoices) })
    } finally {
      set({ invoicesLoading: false })
    }
  },

  createInvoice: async (input) => {
    const created = await invoicesApi.create(input)
    set({ invoices: sortByDueDate([...get().invoices, created]) })
    void get().fetchReport()
    return created
  },

  updateInvoice: async (id, input) => {
    const updated = await invoicesApi.update(id, input)
    set({ invoices: replace(get().invoices, updated) })
    void get().fetchReport()
    return updated
  },

  patchInvoice: async (id, changes) => {
    const updated = await invoicesApi.patch(id, changes)
    set({ invoices: replace(get().invoices, updated) })
    void get().fetchReport()
    return updated
  },

  moveInvoice: async (id, dueDate) => {
    const previous = get().invoices
    const current = previous.find((invoice) => invoice.id === id)
    if (!current) throw new Error('Fatura não encontrada')

    // atualização otimista: o card já aparece no novo período
    set({ invoices: replace(previous, { ...current, dueDate }) })

    try {
      const updated = await invoicesApi.patch(id, { dueDate })
      if (updated.dueDate !== dueDate) {
        // o backend respondeu OK mas ignorou a data (ex.: campo com outro nome no InvoicePatchDTO)
        throw new Error('O backend não alterou o vencimento. Confira se o InvoicePatchDTO tem o campo "dueDate".')
      }
      set({ invoices: replace(get().invoices, updated) })
      void get().fetchReport()
      return updated
    } catch (error) {
      set({ invoices: previous })
      throw error
    }
  },

  confirmProjected: async (invoice, changes = {}) => {
    return get().createInvoice(projectedToInput(invoice, changes))
  },

  deleteInvoice: async (id) => {
    await invoicesApi.remove(id)
    set({ invoices: get().invoices.filter((invoice) => invoice.id !== id) })
    void get().fetchReport()
  },

  resetInvoices: () => set({ invoices: [], invoicesLoading: false }),
})
