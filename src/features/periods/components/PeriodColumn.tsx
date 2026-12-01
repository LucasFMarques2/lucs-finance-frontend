import { useDroppable } from '@dnd-kit/core'
import { ArrowDownLeft, Pencil, Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { Invoice } from '@/features/invoices/types'
import { formatMoney, formatMonthName } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { PeriodColumnData } from '../lib/distribute'
import type { Period } from '../types'
import { DraggableInvoiceCard } from './DraggableInvoiceCard'

type PeriodColumnProps = {
  data: PeriodColumnData
  onEdit: (period: Period) => void
  onDelete: (period: Period) => void
  onAddInvoice: (period: Period) => void
  onEditInvoice: (invoice: Invoice) => void
}

export function PeriodColumn({ data, onEdit, onDelete, onAddInvoice, onEditInvoice }: PeriodColumnProps) {
  const { period, invoices, payments, invoiceTotal, paymentTotal, balance } = data

  const { setNodeRef, isOver } = useDroppable({
    id: `period-${period.id}`,
    data: { period },
  })

  const monthShort = formatMonthName({ year: period.year, month: period.month }).slice(0, 3).toLowerCase()
  const label = `${String(period.startDay).padStart(2, '0')} – ${String(period.endDay).padStart(2, '0')} ${monthShort}`

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex w-72 shrink-0 flex-col rounded-xl border bg-card/70 transition-colors',
        isOver && 'border-primary bg-primary/5 ring-2 ring-primary/30',
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2.5">
        <div>
          <p className="text-sm font-semibold">{label}</p>
          <p className="text-xs text-muted-foreground">
            {invoices.length} {invoices.length === 1 ? 'fatura' : 'faturas'}
          </p>
        </div>
        <div className="flex gap-0.5">
          <Button variant="ghost" size="icon-sm" onClick={() => onEdit(period)} title="Editar período">
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(period)}
            title="Excluir período"
          >
            <Trash2 />
          </Button>
        </div>
      </div>

      <div className="px-2.5 pt-2.5">
        <button
          type="button"
          onClick={() => onAddInvoice(period)}
          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed py-2 text-xs text-muted-foreground transition hover:border-primary/60 hover:bg-primary/5 hover:text-primary"
        >
          <Plus className="size-3.5" /> Adicionar fatura
        </button>
      </div>

      {/* altura limitada: com muitas faturas aparece a barra de rolagem */}
      <div className="flex max-h-[22rem] min-h-32 flex-1 flex-col gap-2 overflow-y-auto p-2.5">
        {invoices.map((invoice) => (
          <DraggableInvoiceCard key={invoice.id} invoice={invoice} onEdit={onEditInvoice} />
        ))}

        {invoices.length === 0 && (
          <div
            className={cn(
              'flex flex-1 items-center justify-center rounded-lg px-3 py-6 text-center text-xs text-muted-foreground',
              isOver && 'text-primary',
            )}
          >
            Nenhuma fatura neste período
          </div>
        )}

        {payments.length > 0 && (
          <div className="mt-1 space-y-1.5 border-t pt-2.5">
            {payments.map((payment) => (
              <div key={payment.id} className="flex items-center gap-2 rounded-md px-1.5 text-xs">
                <ArrowDownLeft className="size-3.5 text-success" />
                <span className="text-muted-foreground">Entrada dia {payment.dayOfPayment.slice(8, 10)}</span>
                <span className="tabular ml-auto font-medium text-success">{formatMoney(payment.value)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-auto grid grid-cols-3 gap-1 border-t bg-table-header/60 px-3 py-2 text-xs">
        <div>
          <p className="text-muted-foreground">Faturas</p>
          <p className="tabular font-medium">{formatMoney(invoiceTotal)}</p>
        </div>
        <div>
          <p className="text-muted-foreground">Entradas</p>
          <p className="tabular font-medium text-success">{formatMoney(paymentTotal)}</p>
        </div>
        <div className="text-right">
          <p className="text-muted-foreground">Saldo</p>
          <p className={cn('tabular font-semibold', balance < 0 ? 'text-destructive' : 'text-foreground')}>
            {formatMoney(balance)}
          </p>
        </div>
      </div>
    </div>
  )
}
