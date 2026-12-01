import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useAppStore } from '@/app/store'
import { invoicesApi } from '@/features/invoices/api'
import { makeInvoice } from '@/test/factories'
import { resetStore } from '@/test/store'

vi.mock('@/features/invoices/api', () => ({
  invoicesApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    patch: vi.fn(),
    remove: vi.fn(),
  },
}))

// o slice recarrega o resumo do mês depois de cada mudança
vi.mock('@/features/month/api', () => ({
  monthApi: { getReport: vi.fn().mockResolvedValue(null) },
}))

const api = vi.mocked(invoicesApi)

const internet = makeInvoice({ id: 1, name: 'Internet', dueDate: '2026-11-06' })
const aluguel = makeInvoice({ id: 2, name: 'Aluguel', dueDate: '2026-11-10' })

beforeEach(() => {
  vi.clearAllMocks()
  resetStore({ invoices: [internet, aluguel], selectedMonth: { year: 2026, month: 11 } })
})

describe('invoices slice', () => {
  it('fetchInvoices carrega e ordena pelo vencimento', async () => {
    api.list.mockResolvedValue([aluguel, internet])

    await useAppStore.getState().fetchInvoices()

    expect(useAppStore.getState().invoices.map((i) => i.id)).toEqual([1, 2])
    expect(useAppStore.getState().invoicesLoading).toBe(false)
  })

  it('createInvoice adiciona na posição certa', async () => {
    const academia = makeInvoice({ id: 3, name: 'Academia', dueDate: '2026-11-01' })
    api.create.mockResolvedValue(academia)

    await useAppStore.getState().createInvoice({
      name: 'Academia',
      value: 99.9,
      dueDate: '2026-11-01',
      numberInstallments: 0,
      fixedInvoice: true,
      isPaid: false,
    })

    expect(useAppStore.getState().invoices.map((i) => i.id)).toEqual([3, 1, 2])
  })

  it('patchInvoice troca a fatura pela resposta da API', async () => {
    api.patch.mockResolvedValue({ ...internet, isPaid: true })

    await useAppStore.getState().patchInvoice(1, { isPaid: true })

    expect(api.patch).toHaveBeenCalledWith(1, { isPaid: true })
    expect(useAppStore.getState().invoices.find((i) => i.id === 1)?.isPaid).toBe(true)
  })

  it('deleteInvoice remove da lista', async () => {
    api.remove.mockResolvedValue(undefined)

    await useAppStore.getState().deleteInvoice(1)

    expect(useAppStore.getState().invoices.map((i) => i.id)).toEqual([2])
  })

  describe('moveInvoice (arrastar e soltar)', () => {
    it('muda a data na hora, antes da resposta da API', async () => {
      let resolve!: (value: typeof internet) => void
      api.patch.mockReturnValue(new Promise((r) => (resolve = r)))

      const pending = useAppStore.getState().moveInvoice(1, '2026-11-14')

      // atualização otimista: já mudou
      expect(useAppStore.getState().invoices.find((i) => i.id === 1)?.dueDate).toBe('2026-11-14')

      resolve({ ...internet, dueDate: '2026-11-14' })
      await pending

      expect(api.patch).toHaveBeenCalledWith(1, { dueDate: '2026-11-14' })
      // e reordenou: a Internet agora vence depois do Aluguel
      expect(useAppStore.getState().invoices.map((i) => i.id)).toEqual([2, 1])
    })

    it('desfaz a mudança se a API recusar', async () => {
      api.patch.mockRejectedValue(new Error('A data não pode ser anterior a hoje'))

      await expect(useAppStore.getState().moveInvoice(1, '2026-11-14')).rejects.toThrow('anterior a hoje')

      expect(useAppStore.getState().invoices).toEqual([internet, aluguel])
    })

    it('desfaz e avisa se o backend ignorar o campo dueDate', async () => {
      // backend respondeu 200, mas com a data antiga
      api.patch.mockResolvedValue(internet)

      await expect(useAppStore.getState().moveInvoice(1, '2026-11-14')).rejects.toThrow('dueDate')

      expect(useAppStore.getState().invoices.find((i) => i.id === 1)?.dueDate).toBe('2026-11-06')
    })
  })
})
