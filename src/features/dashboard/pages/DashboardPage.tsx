import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'

import { useAppStore } from '@/app/store'
import { Button } from '@/components/ui/button'
import { PageHeader } from '@/components/shared/PageHeader'
import { InvoiceFormDialog } from '@/features/invoices/components/InvoiceFormDialog'
import { InvoiceTable } from '@/features/invoices/components/InvoiceTable'
import { MonthSwitcher } from '@/features/month/components/MonthSwitcher'
import { SummaryCards } from '@/features/month/components/SummaryCards'
import { PaymentFormDialog } from '@/features/payments/components/PaymentFormDialog'
import { PaymentTable } from '@/features/payments/components/PaymentTable'
import { PeriodBoard } from '@/features/periods/components/PeriodBoard'
import { currentYearMonth, isInMonth, monthKey, toIso, todayIso } from '@/lib/format'

export function DashboardPage() {
  const profile = useAppStore((s) => s.profile)
  const invoices = useAppStore((s) => s.invoices)
  const payments = useAppStore((s) => s.payments)
  const selectedMonth = useAppStore((s) => s.selectedMonth)

  const [newInvoice, setNewInvoice] = useState(false)
  const [newPayment, setNewPayment] = useState(false)

  const monthInvoices = useMemo(
    () => invoices.filter((invoice) => isInMonth(invoice.dueDate, selectedMonth)),
    [invoices, selectedMonth],
  )
  const monthPayments = useMemo(
    () => payments.filter((payment) => isInMonth(payment.dayOfPayment, selectedMonth)),
    [payments, selectedMonth],
  )

  // nova fatura em outro mês já vem com o dia 1 daquele mês
  const defaultDueDate =
    monthKey(selectedMonth) === monthKey(currentYearMonth()) ? todayIso() : toIso(selectedMonth.year, selectedMonth.month, 1)

  const firstName = profile?.userName?.split(' ')[0]

  return (
    <div className="space-y-8">
      <PageHeader
        title={firstName ? `Olá, ${firstName}` : 'Visão geral'}
        description="Quanto entrou, quanto saiu e quanto sobra para o próximo mês."
        actions={
          <>
            <MonthSwitcher />
            <Button variant="outline" onClick={() => setNewPayment(true)}>
              <Plus /> Pagamento
            </Button>
            <Button onClick={() => setNewInvoice(true)}>
              <Plus /> Fatura
            </Button>
          </>
        }
      />

      <SummaryCards />

      <PeriodBoard />

      <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Faturas do mês</h2>
          <InvoiceTable invoices={monthInvoices} />
        </section>
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Pagamentos do mês</h2>
          <PaymentTable payments={monthPayments} />
        </section>
      </div>

      <InvoiceFormDialog open={newInvoice} onOpenChange={setNewInvoice} defaultDueDate={defaultDueDate} />
      <PaymentFormDialog open={newPayment} onOpenChange={setNewPayment} />
    </div>
  )
}
