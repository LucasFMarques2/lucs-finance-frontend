import { useMemo, useState } from 'react'
import { Plus } from 'lucide-react'

import { useAppStore } from '@/app/store'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/shared/PageHeader'
import { MonthSwitcher } from '@/features/month/components/MonthSwitcher'
import { formatMonthLabel, isInMonth } from '@/lib/format'
import { InvoiceFormDialog } from '../components/InvoiceFormDialog'
import { InvoiceTable } from '../components/InvoiceTable'

export function InvoicesPage() {
  const invoices = useAppStore((s) => s.invoices)
  const loading = useAppStore((s) => s.invoicesLoading)
  const selectedMonth = useAppStore((s) => s.selectedMonth)

  const [showAll, setShowAll] = useState(false)
  const [creating, setCreating] = useState(false)

  const visible = useMemo(
    () => (showAll ? invoices : invoices.filter((invoice) => isInMonth(invoice.dueDate, selectedMonth))),
    [invoices, selectedMonth, showAll],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faturas"
        description={showAll ? 'Todas as faturas cadastradas.' : `Faturas com vencimento em ${formatMonthLabel(selectedMonth).toLowerCase()}.`}
        actions={
          <>
            {!showAll && <MonthSwitcher />}
            <Button onClick={() => setCreating(true)}>
              <Plus /> Nova fatura
            </Button>
          </>
        }
      />

      <div className="flex items-center gap-2">
        <Checkbox id="show-all-invoices" checked={showAll} onCheckedChange={(v) => setShowAll(v === true)} />
        <Label htmlFor="show-all-invoices" className="font-normal text-muted-foreground">
          Mostrar faturas de todos os meses
        </Label>
      </div>

      {loading && invoices.length === 0 ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <InvoiceTable invoices={visible} emptyText={showAll ? 'Nenhuma fatura cadastrada.' : 'Nenhuma fatura neste mês.'} />
      )}

      <InvoiceFormDialog open={creating} onOpenChange={setCreating} />
    </div>
  )
}
