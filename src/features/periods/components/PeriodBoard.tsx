import { useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { CalendarRange, Plus } from 'lucide-react'
import { toast } from 'sonner'

import { useAppStore } from '@/app/store'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { useInvoicesWithRecurring } from '@/features/invoices/hooks'
import type { Invoice } from '@/features/invoices/types'
import { parseApiError } from '@/lib/errors'
import { InvoiceFormDialog } from '@/features/invoices/components/InvoiceFormDialog'
import { formatDate, todayIso } from '@/lib/format'
import { distributeByPeriod, getDropDueDate, getPeriodDefaultDueDate } from '../lib/distribute'
import type { Period } from '../types'
import { DraggableInvoiceCard, InvoiceCardView } from './DraggableInvoiceCard'
import { PeriodColumn } from './PeriodColumn'
import { PeriodFormDialog } from './PeriodFormDialog'

/**
 * Quadro com os períodos do mês. Arrastar uma fatura para outro período
 * muda o vencimento dela para o primeiro dia desse período (PATCH /fatura/{id}).
 */
export function PeriodBoard() {
  const invoices = useInvoicesWithRecurring()
  const payments = useAppStore((s) => s.payments)
  const periods = useAppStore((s) => s.periods)
  const periodsLoading = useAppStore((s) => s.periodsLoading)
  const selectedMonth = useAppStore((s) => s.selectedMonth)
  const moveInvoice = useAppStore((s) => s.moveInvoice)
  const confirmProjected = useAppStore((s) => s.confirmProjected)
  const deletePeriod = useAppStore((s) => s.deletePeriod)

  const [activeInvoice, setActiveInvoice] = useState<Invoice | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Period | null>(null)
  const [deleting, setDeleting] = useState<Period | null>(null)
  const [addingTo, setAddingTo] = useState<Period | null>(null)
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null)

  const sensors = useSensors(
    // só começa a arrastar depois de mover 6px: assim os cliques continuam funcionando
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  )

  const { columns, unassigned, monthInvoices } = useMemo(
    () => distributeByPeriod(invoices, payments, periods, selectedMonth),
    [invoices, payments, periods, selectedMonth],
  )

  function handleDragStart(event: DragStartEvent) {
    const invoiceId = event.active.data.current?.invoiceId as number | undefined
    setActiveInvoice(monthInvoices.find((invoice) => invoice.id === invoiceId) ?? null)
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveInvoice(null)

    const invoiceId = event.active.data.current?.invoiceId as number | undefined
    const target = event.over?.data.current?.period as Period | undefined
    const invoice = monthInvoices.find((item) => item.id === invoiceId)
    if (!invoice || !target) return

    const newDueDate = getDropDueDate(invoice, target)
    // soltou no mesmo período: nada muda
    if (!newDueDate) return

    try {
      if (invoice.projected) {
        await confirmProjected(invoice, { dueDate: newDueDate })
      } else {
        await moveInvoice(invoice.id, newDueDate)
      }
      toast.success(`“${invoice.name}” agora vence em ${formatDate(newDueDate)}`)
    } catch (error) {
      toast.error(parseApiError(error).message)
    }
  }

  function openCreate() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(period: Period) {
    setEditing(period)
    setFormOpen(true)
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <CalendarRange className="size-5 text-primary" /> Períodos do mês
        </h2>
        <Button variant="outline" size="sm" onClick={openCreate}>
          <Plus /> Novo período
        </Button>
      </div>

      {periodsLoading && periods.length === 0 ? (
        <div className="flex gap-4">
          <Skeleton className="h-64 w-72" />
          <Skeleton className="h-64 w-72" />
          <Skeleton className="h-64 w-72" />
        </div>
      ) : periods.length === 0 ? (
        <EmptyState
          title="Nenhum período neste mês"
          action={
            <Button size="sm" onClick={openCreate}>
              <Plus /> Criar primeiro período
            </Button>
          }
        />
      ) : (
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveInvoice(null)}
        >
          <div className="flex gap-4 overflow-x-auto pb-3">
            {columns.map((column) => (
              <PeriodColumn
                key={column.period.id}
                data={column}
                onEdit={openEdit}
                onDelete={setDeleting}
                onAddInvoice={setAddingTo}
                onEditInvoice={setEditingInvoice}
              />
            ))}

            {unassigned.length > 0 && (
              <div className="flex w-72 shrink-0 flex-col rounded-xl border border-dashed bg-transparent">
                <div className="border-b border-dashed px-3 py-2.5">
                  <p className="text-sm font-semibold text-muted-foreground">Fora dos períodos</p>
                </div>
                <div className="flex max-h-[22rem] flex-col gap-2 overflow-y-auto p-2.5">
                  {unassigned.map((invoice) => (
                    <DraggableInvoiceCard key={invoice.id} invoice={invoice} onEdit={setEditingInvoice} />
                  ))}
                </div>
              </div>
            )}
          </div>

          <DragOverlay dropAnimation={null}>
            {activeInvoice ? (
              <div className="w-64">
                <InvoiceCardView invoice={activeInvoice} floating />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <PeriodFormDialog open={formOpen} onOpenChange={setFormOpen} period={editing} />

      <InvoiceFormDialog
        open={!!addingTo}
        onOpenChange={(open) => !open && setAddingTo(null)}
        defaultDueDate={addingTo ? getPeriodDefaultDueDate(addingTo, todayIso()) : undefined}
      />

      <InvoiceFormDialog
        open={!!editingInvoice}
        onOpenChange={(open) => !open && setEditingInvoice(null)}
        invoice={editingInvoice}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Excluir período"
        description="O período será excluído. As faturas e pagamentos continuam cadastrados, só deixam de aparecer agrupados aqui."
        onConfirm={async () => {
          if (!deleting) return
          try {
            await deletePeriod(deleting.id)
            toast.success('Período excluído')
          } catch (error) {
            toast.error(parseApiError(error).message)
          }
        }}
      />
    </section>
  )
}
