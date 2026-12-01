/**
 * Período de um mês definido pelo usuário (ex.: dia 02 ao dia 13).
 * As faturas e pagamentos de cada período são calculados pela data,
 * igual ao backend: não existe ligação fixa entre fatura e período.
 */
export type Period = {
  id: number
  year: number
  month: number
  startDay: number
  endDay: number
}

export type PeriodInput = {
  startDay: number
  endDay: number
}
