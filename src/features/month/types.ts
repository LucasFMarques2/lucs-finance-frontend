/** FinancialSummaryDTO do backend */
export type FinancialSummary = {
  invoiceCount: number
  invoiceTotal: number
  balanceCount: number
  balanceTotal: number
  /** faturas já pagas */
  totalOut: number
  /** pagamentos recebidos */
  totalIn: number
  result: number
}

/** MonthlyReportResponseDTO (GET /registro-mensal) */
export type MonthlyReport = {
  year: number
  month: number
  summary: FinancialSummary
}
