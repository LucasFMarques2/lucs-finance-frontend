import { useState } from 'react'
import { ArrowDownLeft, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { useAppStore } from '@/app/store'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { Money } from '@/components/shared/Money'
import { parseApiError } from '@/lib/errors'
import { formatDate, roundMoney } from '@/lib/format'
import type { Payment } from '../types'
import { PaymentFormDialog } from './PaymentFormDialog'

export function PaymentTable({ payments, emptyText = 'Nenhum pagamento neste mês.' }: { payments: Payment[]; emptyText?: string }) {
  const deletePayment = useAppStore((s) => s.deletePayment)

  const [editing, setEditing] = useState<Payment | null>(null)
  const [deleting, setDeleting] = useState<Payment | null>(null)

  const total = roundMoney(payments.reduce((sum, payment) => sum + payment.value, 0))

  if (payments.length === 0) {
    return <EmptyState title={emptyText} description="Registre salário e outros recebimentos com “Novo pagamento”." />
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead className="text-right">Valor</TableHead>
            <TableHead className="w-0" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-full bg-success/15 text-success">
                    <ArrowDownLeft className="size-3.5" />
                  </span>
                  <span className="tabular">{formatDate(payment.dayOfPayment)}</span>
                </div>
              </TableCell>
              <TableCell className="text-right font-medium text-success">
                <Money value={payment.value} />
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => setEditing(payment)} title="Editar">
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => setDeleting(payment)}
                    title="Excluir"
                  >
                    <Trash2 />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow className="hover:bg-transparent">
            <TableCell className="text-muted-foreground">
              {payments.length} {payments.length === 1 ? 'pagamento' : 'pagamentos'}
            </TableCell>
            <TableCell className="text-right font-semibold text-success">
              <Money value={total} />
            </TableCell>
            <TableCell />
          </TableRow>
        </TableFooter>
      </Table>

      <PaymentFormDialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)} payment={editing} />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Excluir pagamento"
        description="Esse pagamento será excluído. Essa ação não pode ser desfeita."
        onConfirm={async () => {
          if (!deleting) return
          try {
            await deletePayment(deleting.id)
            toast.success('Pagamento excluído')
          } catch (error) {
            toast.error(parseApiError(error).message)
          }
        }}
      />
    </>
  )
}
