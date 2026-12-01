import type { AppSlice } from '@/app/store'
import { monthKey } from '@/lib/format'
import { periodsApi } from './api'
import type { Period, PeriodInput } from './types'

export type PeriodsSlice = {
  periods: Period[]
  periodsLoading: boolean
  fetchPeriods: () => Promise<void>
  createPeriod: (input: PeriodInput) => Promise<Period>
  updatePeriod: (period: Period, input: PeriodInput) => Promise<Period>
  deletePeriod: (id: number) => Promise<void>
  resetPeriods: () => void
}

function sortByStart(list: Period[]) {
  return [...list].sort((a, b) => a.startDay - b.startDay)
}

export const createPeriodsSlice: AppSlice<PeriodsSlice> = (set, get) => ({
  periods: [],
  periodsLoading: false,

  fetchPeriods: async () => {
    const requested = get().selectedMonth
    const isStillSelected = () => monthKey(get().selectedMonth) === monthKey(requested)

    set({ periodsLoading: true, periods: [] })
    try {
      const periods = await periodsApi.list(requested)
      if (isStillSelected()) set({ periods: sortByStart(periods) })
    } finally {
      if (isStillSelected()) set({ periodsLoading: false })
    }
  },

  createPeriod: async (input) => {
    const created = await periodsApi.create(get().selectedMonth, input)
    set({ periods: sortByStart([...get().periods, created]) })
    return created
  },

  updatePeriod: async (period, input) => {
    const updated = await periodsApi.update(period, input)
    set({ periods: sortByStart(get().periods.map((p) => (p.id === updated.id ? updated : p))) })
    return updated
  },

  deletePeriod: async (id) => {
    await periodsApi.remove(id)
    set({ periods: get().periods.filter((p) => p.id !== id) })
  },

  resetPeriods: () => set({ periods: [], periodsLoading: false }),
})
