import type { Invoice } from '@/features/invoices/types'
import type { Payment } from '@/features/payments/types'
import type { Period } from '@/features/periods/types'

/** Dados de exemplo para os testes. Passe só o que importa para o caso. */

let nextId = 1000

export function makeInvoice(overrides: Partial<Invoice> = {}): Invoice {
  return {
    id: nextId++,
    name: 'Internet',
    value: 100,
    dueDate: '2026-11-10',
    numberInstallments: 0,
    fixedInvoice: false,
    isPaid: false,
    ...overrides,
  }
}

export function makePayment(overrides: Partial<Payment> = {}): Payment {
  return {
    id: nextId++,
    value: 1000,
    dayOfPayment: '2026-11-05',
    ...overrides,
  }
}

export function makePeriod(overrides: Partial<Period> = {}): Period {
  return {
    id: nextId++,
    year: 2026,
    month: 11,
    startDay: 1,
    endDay: 14,
    ...overrides,
  }
}

/** Erro no formato que o axios lança quando a API responde com erro. */
export function makeAxiosError(status: number, data: unknown) {
  return Object.assign(new Error(`Request failed with status code ${status}`), {
    isAxiosError: true,
    response: { status, data },
  })
}
