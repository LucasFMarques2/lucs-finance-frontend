import { useState } from 'react'
import { Pencil, Repeat, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { useAppStore } from '@/app/store'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { Money } from '@/components/shared/Money'
import { parseApiError } from '@/lib/errors'
import { formatDate, roundMoney } from '@/lib/format'
import type { Invoice } from '../types'
import { InvoiceFormDialog } from './InvoiceFormDialog'

export function InvoiceTable({ invoices, emptyText = 'Nenhuma fatura neste mês.' }: { invoices: Invoice[]; emptyText?: string }) {
  const patchInvoice = useAppStore((s) => s.patchInvoice)
  const confirmProjected = useAppStore((s) => s.confirmProjected)
  const deleteInvoice = useAppStore((s) => s.deleteInvoice)

  const [editing, setEditing] = useState<Invoice | null>(null)
  const [deleting, setDeleting] = useState<Invoice | null>(null)

  const total = roundMoney(invoices.reduce((sum, invoice) => sum + invoice.value, 0))

  async function togglePaid(invoice: Invoice) {
    try {
      if (invoice.projected) {
        await confirmProjected(invoice, { isPaid: true })
      } else {
        await patchInvoice(invoice.id, { isPaid: !invoice.isPaid })
      }
      toast.success(invoice.isPaid ? 'Fatura marcada como pendente' : 'Fatura marcada como paga')
    } catch (error) {
      toast.error(parseApiError(error).message)
    }
  }

  if (invoices.length === 0) {
    return <EmptyState title={emptyText} />
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Fatura</TableHead>
            <TableHead>Vencimento</TableHead>
            <TableHead className="text-right">Valor</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-0" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{invoice.name}</span>
                  {invoice.projected && (
                    <Badge variant="outline" title="Fatura fixa repetida do mês anterior. Ela é salva quando você marca como paga ou edita.">
                      Prevista
                    </Badge>
                  )}
                  {invoice.fixedInvoice && (
                    <Badge variant="secondary" title="Fatura fixa">
                      <Repeat /> Fixa
                    </Badge>
                  )}
                  {!!invoice.numberInstallments && invoice.numberInstallments > 0 && (
                    <Badge variant="outline">{invoice.numberInstallments}x</Badge>
                  )}
                </div>
              </TableCell>
              <TableCell className="tabular text-muted-foreground">{formatDate(invoice.dueDate)}</TableCell>
              <TableCell className="text-right font-medium">
                <Money value={invoice.value} />
              </TableCell>
              <TableCell>
                <button type="button" onClick={() => togglePaid(invoice)} className="cursor-pointer" title="Clique para alternar">
                  <Badge variant={invoice.isPaid ? 'success' : 'warning'}>{invoice.isPaid ? 'Paga' : 'Pendente'}</Badge>
                </button>
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => setEditing(invoice)} title="Editar">
                    <Pencil />
                  </Button>
                  {!invoice.projected && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleting(invoice)}
                      title="Excluir"
                    >
                      <Trash2 />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={2} className="text-muted-foreground">
              {invoices.length} {invoices.length === 1 ? 'fatura' : 'faturas'}
            </TableCell>
            <TableCell className="text-right font-semibold">
              <Money value={total} />
            </TableCell>
            <TableCell colSpan={2} />
          </TableRow>
        </TableFooter>
      </Table>

      <InvoiceFormDialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)} invoice={editing} />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Excluir fatura"
        description={`A fatura “${deleting?.name ?? ''}” será excluída. Essa ação não pode ser desfeita.`}
        onConfirm={async () => {
          if (!deleting) return
          try {
            await deleteInvoice(deleting.id)
            toast.success('Fatura excluída')
          } catch (error) {
            toast.error(parseApiError(error).message)
          }
        }}
      />
    </>
  )
}
