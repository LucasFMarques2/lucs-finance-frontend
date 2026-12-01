import { http } from '@/lib/http'
import type { YearMonth } from '@/lib/format'
import type { FinancialSummary, MonthlyReport } from './types'

function toSummary(dto: FinancialSummary): FinancialSummary {
  return {
    invoiceCount: Number(dto.invoiceCount),
    invoiceTotal: Number(dto.invoiceTotal),
    balanceCount: Number(dto.balanceCount),
    balanceTotal: Number(dto.balanceTotal),
    totalOut: Number(dto.totalOut),
    totalIn: Number(dto.totalIn),
    result: Number(dto.result),
  }
}

export const monthApi = {
  async getReport(ym: YearMonth): Promise<MonthlyReport> {
    const { data } = await http.get<MonthlyReport>('/registro-mensal', {
      params: { ano: ym.year, mes: ym.month },
    })
    return { year: data.year, month: data.month, summary: toSummary(data.summary) }
  },
}
