import { useDraggable } from '@dnd-kit/core'
import { Pencil } from 'lucide-react'

import type { Invoice } from '@/features/invoices/types'
import { formatMoney, formatShortDate } from '@/lib/format'
import { cn } from '@/lib/utils'

type DraggableInvoiceCardProps = {
  invoice: Invoice
  onEdit: (invoice: Invoice) => void
}

export function DraggableInvoiceCard({ invoice, onEdit }: DraggableInvoiceCardProps) {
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
      <InvoiceCardView invoice={invoice} onEdit={onEdit} />
    </div>
  )
}

/** Visual do card, usado também no DragOverlay (o card que "voa" com o mouse). */
export function InvoiceCardView({
  invoice,
  onEdit,
  floating = false,
}: {
  invoice: Invoice
  onEdit?: (invoice: Invoice) => void
  floating?: boolean
}) {
  return (
    <div
      className={cn(
        'group flex cursor-grab items-center gap-2.5 rounded-lg border bg-secondary/60 py-2 pr-1.5 pl-3 transition hover:border-primary/40 hover:bg-secondary active:cursor-grabbing',
        floating && 'rotate-2 border-primary/60 bg-secondary shadow-xl shadow-black/40',
        invoice.projected && !floating && 'border-dashed bg-secondary/30',
      )}
      title={invoice.projected ? 'Fatura fixa prevista. Ela é salva quando você edita ou arrasta.' : undefined}
    >
      <span
        className={cn('size-2 shrink-0 rounded-full', invoice.isPaid ? 'bg-success' : 'bg-warning')}
        title={invoice.isPaid ? 'Paga' : 'Pendente'}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{invoice.name}</p>
        <p className="text-xs text-muted-foreground">
          Vence {formatShortDate(invoice.dueDate)}
          {invoice.projected && ' · prevista'}
        </p>
      </div>
      <span className="tabular text-sm font-medium">{formatMoney(invoice.value)}</span>

      {onEdit && (
        <button
          type="button"
          title="Editar fatura"
          aria-label={`Editar ${invoice.name}`}
          // não deixa o clique no lápis começar um arraste
          onPointerDown={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.stopPropagation()}
          onClick={() => onEdit(invoice)}
          className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Pencil className="size-3.5" />
        </button>
      )}
    </div>
  )
}
