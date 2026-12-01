import { create, type StateCreator } from 'zustand'

import { createAuthSlice, type AuthSlice } from '@/features/auth/slice'
import { createUserSlice, type UserSlice } from '@/features/user/slice'
import { createInvoicesSlice, type InvoicesSlice } from '@/features/invoices/slice'
import { createPaymentsSlice, type PaymentsSlice } from '@/features/payments/slice'
import { createMonthSlice, type MonthSlice } from '@/features/month/slice'
import { createPeriodsSlice, type PeriodsSlice } from '@/features/periods/slice'


export type AppState = AuthSlice & UserSlice & InvoicesSlice & PaymentsSlice & MonthSlice & PeriodsSlice

export type AppSlice<T> = StateCreator<AppState, [], [], T>

export const useAppStore = create<AppState>()((...args) => ({
  ...createAuthSlice(...args),
  ...createUserSlice(...args),
  ...createInvoicesSlice(...args),
  ...createPaymentsSlice(...args),
  ...createMonthSlice(...args),
  ...createPeriodsSlice(...args),
}))
