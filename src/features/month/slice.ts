import type { AppSlice } from '@/app/store'
import { currentYearMonth, monthKey, shiftMonth, type YearMonth } from '@/lib/format'
import { monthApi } from './api'
import type { MonthlyReport } from './types'

export type MonthSlice = {
  /** Mês que o usuário está olhando. Todas as telas seguem esse mês. */
  selectedMonth: YearMonth
  report: MonthlyReport | null
  reportLoading: boolean
  setSelectedMonth: (ym: YearMonth) => void
  shiftSelectedMonth: (delta: number) => void
  fetchReport: () => Promise<void>
  resetMonth: () => void
}

export const createMonthSlice: AppSlice<MonthSlice> = (set, get) => ({
  selectedMonth: currentYearMonth(),
  report: null,
  reportLoading: false,

  setSelectedMonth: (ym) => {
    if (monthKey(ym) === monthKey(get().selectedMonth)) return
    set({ selectedMonth: ym, report: null })
  },

  shiftSelectedMonth: (delta) => {
    get().setSelectedMonth(shiftMonth(get().selectedMonth, delta))
  },

  fetchReport: async () => {
    const requested = get().selectedMonth
    const isStillSelected = () => monthKey(get().selectedMonth) === monthKey(requested)

    set({ reportLoading: true })
    try {
      const report = await monthApi.getReport(requested)
      // ignora a resposta se o usuário já trocou de mês enquanto carregava
      if (isStillSelected()) set({ report })
    } catch (error) {
      console.error('Falha ao carregar o registro mensal', error)
    } finally {
      if (isStillSelected()) set({ reportLoading: false })
    }
  },

  resetMonth: () => set({ selectedMonth: currentYearMonth(), report: null, reportLoading: false }),
})
