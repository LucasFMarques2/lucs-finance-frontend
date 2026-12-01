import { http } from '@/lib/http'
import { apiDateToIso, isoToApiDate } from '@/lib/format'
import type { Payment, PaymentInput, PaymentPatch } from './types'

type PaymentDTO = { id: number; value: number; dayOfPayment: string }

export function toPayment(dto: PaymentDTO): Payment {
  return {
    id: dto.id,
    value: Number(dto.value),
    dayOfPayment: apiDateToIso(dto.dayOfPayment),
  }
}

function toBody(input: PaymentPatch) {
  return input.dayOfPayment ? { ...input, dayOfPayment: isoToApiDate(input.dayOfPayment) } : input
}

export const paymentsApi = {
  async list(): Promise<Payment[]> {
    const { data } = await http.get<PaymentDTO[]>('/pagamento')
    return data.map(toPayment)
  },

  async create(input: PaymentInput): Promise<Payment> {
    const { data } = await http.post<PaymentDTO>('/pagamento', toBody(input))
    return toPayment(data)
  },

  async update(id: number, input: PaymentInput): Promise<Payment> {
    const { data } = await http.put<PaymentDTO>(`/pagamento/${id}`, toBody(input))
    return toPayment(data)
  },

  async patch(id: number, changes: PaymentPatch): Promise<Payment> {
    const { data } = await http.patch<PaymentDTO>(`/pagamento/${id}`, toBody(changes))
    return toPayment(data)
  },

  async remove(id: number): Promise<void> {
    await http.delete(`/pagamento/${id}`)
  },
}
