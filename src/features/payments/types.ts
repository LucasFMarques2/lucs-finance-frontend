/**
 * Pagamento (dinheiro que entra: salário, recebimentos esporádicos).
 * No backend é o "Balance" (rota /pagamento). Data em ISO aqui no front.
 */
export type Payment = {
  id: number
  value: number
  dayOfPayment: string
}

/** BalanceRequestDTO */
export type PaymentInput = {
  value: number
  dayOfPayment: string
}

/** BalancePatchDTO */
export type PaymentPatch = Partial<PaymentInput>
