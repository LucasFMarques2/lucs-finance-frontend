/**
 * Fatura no front. Mesmos campos do InvoiceResponseDTO,
 * mas com a data em ISO (yyyy-MM-dd).
 */
export type Invoice = {
  id: number
  name: string
  value: number
  dueDate: string
  numberInstallments: number | null
  fixedInvoice: boolean
  isPaid: boolean
}

/** InvoiceRequestDTO (POST e PUT) */
export type InvoiceInput = {
  name: string
  value: number
  dueDate: string
  numberInstallments: number
  fixedInvoice: boolean
  isPaid: boolean
}

/** InvoicePatchDTO: só os campos que mudaram */
export type InvoicePatch = Partial<InvoiceInput>
