import { http } from '@/lib/http'
import { apiDateToIso, isoToApiDate } from '@/lib/format'
import type { Invoice, InvoiceInput, InvoicePatch } from './types'

/** Formato que chega do backend (data em dd/MM/yyyy) */
type InvoiceDTO = Omit<Invoice, 'dueDate'> & { dueDate: string }

export function toInvoice(dto: InvoiceDTO): Invoice {
  return {
    id: dto.id,
    name: dto.name,
    value: Number(dto.value),
    dueDate: apiDateToIso(dto.dueDate),
    numberInstallments: dto.numberInstallments ?? null,
    fixedInvoice: Boolean(dto.fixedInvoice),
    isPaid: Boolean(dto.isPaid),
  }
}

function toBody(input: InvoicePatch) {
  return input.dueDate ? { ...input, dueDate: isoToApiDate(input.dueDate) } : input
}

export const invoicesApi = {
  async list(): Promise<Invoice[]> {
    const { data } = await http.get<InvoiceDTO[]>('/fatura')
    return data.map(toInvoice)
  },

  async create(input: InvoiceInput): Promise<Invoice> {
    const { data } = await http.post<InvoiceDTO>('/fatura', toBody(input))
    return toInvoice(data)
  },

  async update(id: number, input: InvoiceInput): Promise<Invoice> {
    const { data } = await http.put<InvoiceDTO>(`/fatura/${id}`, toBody(input))
    return toInvoice(data)
  },

  async patch(id: number, changes: InvoicePatch): Promise<Invoice> {
    const { data } = await http.patch<InvoiceDTO>(`/fatura/${id}`, toBody(changes))
    return toInvoice(data)
  },

  async remove(id: number): Promise<void> {
    await http.delete(`/fatura/${id}`)
  },
}
