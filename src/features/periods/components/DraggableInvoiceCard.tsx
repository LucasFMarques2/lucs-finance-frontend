import { useDraggable } from '@dnd-kit/core'
import { GripVertical } from 'lucide-react'

import type { Invoice } from '@/features/invoices/types'
import { formatMoney, formatShortDate } from '@/lib/format'
import { cn } from '@/lib/utils'

export function DraggableInvoiceCard({ invoice }: { invoice: Invoice }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `invoice-${invoice.id}`,
    data: { invoiceId: invoice.id },
  })

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={cn('touch-none outline-none', isDragging && 'opacity-30')}
      aria-label={`Arrastar fatura ${invoice.name}`}
    >
      <InvoiceCardView invoice={invoice} />
    </div>
  )
}

/** Visual do card, usado também no DragOverlay (o card que "voa" com o mouse). */
export function InvoiceCardView({ invoice, floating = false }: { invoice: Invoice; floating?: boolean }) {
  return (
    <div
      className={cn(
        'group flex cursor-grab items-center gap-2 rounded-lg border bg-secondary/60 px-2.5 py-2 transition hover:border-primary/40 hover:bg-secondary active:cursor-grabbing',
        floating && 'rotate-2 border-primary/60 bg-secondary shadow-xl shadow-black/40',
      )}
    >
      <GripVertical className="size-4 shrink-0 text-muted-foreground/60 group-hover:text-muted-foreground" />
      <span
        className={cn('size-2 shrink-0 rounded-full', invoice.isPaid ? 'bg-success' : 'bg-warning')}
        title={invoice.isPaid ? 'Paga' : 'Pendente'}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{invoice.name}</p>
        <p className="text-xs text-muted-foreground">Vence {formatShortDate(invoice.dueDate)}</p>
      </div>
      <span className="tabular text-sm font-medium">{formatMoney(invoice.value)}</span>
    </div>
  )
}
