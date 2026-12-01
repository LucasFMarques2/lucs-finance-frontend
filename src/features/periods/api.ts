import { http } from '@/lib/http'
import type { YearMonth } from '@/lib/format'
import type { Period, PeriodInput } from './types'

/** PeriodResponseDTO (também traz summary, invoices e balances, que o front recalcula localmente) */
type PeriodDTO = Period & Record<string, unknown>

function toPeriod(dto: PeriodDTO): Period {
  return {
    id: dto.id,
    year: dto.year,
    month: dto.month,
    startDay: dto.startDay,
    endDay: dto.endDay,
  }
}

export const periodsApi = {
  async list(ym: YearMonth): Promise<Period[]> {
    const { data } = await http.get<PeriodDTO[]>('/periodos', { params: { ano: ym.year, mes: ym.month } })
    return data.map(toPeriod)
  },

  async create(ym: YearMonth, input: PeriodInput): Promise<Period> {
    const { data } = await http.post<PeriodDTO>('/periodos', { year: ym.year, month: ym.month, ...input })
    return toPeriod(data)
  },

  async update(period: Period, input: PeriodInput): Promise<Period> {
    const { data } = await http.put<PeriodDTO>(`/periodos/${period.id}`, {
      year: period.year,
      month: period.month,
      ...input,
    })
    return toPeriod(data)
  },

  async remove(id: number): Promise<void> {
    await http.delete(`/periodos/${id}`)
  },
}
