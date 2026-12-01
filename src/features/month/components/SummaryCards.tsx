import { useMemo, type ReactNode } from 'react'
import { ArrowDownLeft, ArrowUpRight, Clock, PiggyBank, Wallet } from 'lucide-react'

import { useAppStore } from '@/app/store'
import { useInvoicesWithRecurring } from '@/features/invoices/hooks'
import { formatMoney, formatMonthName, isInMonth, shiftMonth } from '@/lib/format'
import { cn } from '@/lib/utils'
import { computeMonthBalance } from '../lib/monthBalance'

export function SummaryCards() {
  const invoices = useInvoicesWithRecurring()
  const payments = useAppStore((s) => s.payments)
  const selectedMonth = useAppStore((s) => s.selectedMonth)
  const report = useAppStore((s) => s.report)

  const balance = useMemo(() => {
    // o resumo do backend não conhece as faturas fixas previstas; nesse caso calcula aqui
    const hasProjected = invoices.some((invoice) => invoice.projected && isInMonth(invoice.dueDate, selectedMonth))
    return computeMonthBalance(invoices, payments, selectedMonth, hasProjected ? null : report?.summary)
  }, [invoices, payments, selectedMonth, report])

  const previousName = formatMonthName(shiftMonth(selectedMonth, -1))
  const nextName = formatMonthName(shiftMonth(selectedMonth, 1))

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <StatCard
        icon={<Wallet />}
        tone="neutral"
        label="Saldo inicial"
        value={balance.carryIn}
        signed
        footnote={`Veio de ${previousName.toLowerCase()}`}
      />
      <StatCard
        icon={<ArrowDownLeft />}
        tone="success"
        label="Entrou"
        value={balance.income}
        footnote={`${balance.incomeCount} ${balance.incomeCount === 1 ? 'pagamento' : 'pagamentos'}`}
      />
      <StatCard
        icon={<ArrowUpRight />}
        tone="destructive"
        label="Saiu"
        value={balance.paid}
        footnote={`${balance.paidCount} ${balance.paidCount === 1 ? 'fatura paga' : 'faturas pagas'}`}
      />
      <StatCard
        icon={<Clock />}
        tone="warning"
        label="A pagar"
        value={balance.pending}
        footnote={`${balance.pendingCount} ${balance.pendingCount === 1 ? 'fatura pendente' : 'faturas pendentes'}`}
      />
      <StatCard
        icon={<PiggyBank />}
        tone={balance.closing < 0 ? 'destructive' : 'primary'}
        label={`Sobra para ${nextName.toLowerCase()}`}
        value={balance.closing}
        signed
        highlight
        footnote={balance.closing < 0 ? `${nextName} começa negativo` : undefined}
      />
    </div>
  )
}

const tones = {
  neutral: 'bg-secondary text-secondary-foreground',
  primary: 'bg-primary/15 text-primary',
  success: 'bg-success/15 text-success',
  destructive: 'bg-destructive/15 text-destructive',
  warning: 'bg-warning/15 text-warning',
}

function StatCard({
  icon,
  label,
  value,
  footnote,
  tone,
  signed = false,
  highlight = false,
}: {
  icon: ReactNode
  label: string
  value: number
  footnote?: string
  tone: keyof typeof tones
  signed?: boolean
  highlight?: boolean
}) {
  return (
    <div
      className={cn(
        'relative flex flex-col gap-3 overflow-hidden rounded-xl border bg-card p-4',
        highlight && 'border-primary/40 bg-gradient-to-br from-primary/10 via-card to-card',
        highlight && value < 0 && 'border-destructive/40 from-destructive/10',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className={cn('flex size-8 items-center justify-center rounded-lg [&_svg]:size-4', tones[tone])}>{icon}</span>
      </div>
      <span
        className={cn(
          'tabular text-2xl font-semibold tracking-tight',
          signed && value < 0 && 'text-destructive',
          signed && value > 0 && highlight && 'text-primary',
        )}
      >
        {formatMoney(value)}
      </span>
      {footnote && (
        <span className="truncate text-xs text-muted-foreground" title={footnote}>
          {footnote}
        </span>
      )}
    </div>
  )
}
