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
import { PaymentFormDialog } from '../components/PaymentFormDialog'
import { PaymentTable } from '../components/PaymentTable'

export function PaymentsPage() {
  const payments = useAppStore((s) => s.payments)
  const loading = useAppStore((s) => s.paymentsLoading)
  const selectedMonth = useAppStore((s) => s.selectedMonth)

  const [showAll, setShowAll] = useState(false)
  const [creating, setCreating] = useState(false)

  const visible = useMemo(
    () => (showAll ? payments : payments.filter((payment) => isInMonth(payment.dayOfPayment, selectedMonth))),
    [payments, selectedMonth, showAll],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pagamentos"
        description={
          showAll ? 'Todos os recebimentos cadastrados.' : `Recebimentos de ${formatMonthLabel(selectedMonth).toLowerCase()}.`
        }
        actions={
          <>
            {!showAll && <MonthSwitcher />}
            <Button onClick={() => setCreating(true)}>
              <Plus /> Novo pagamento
            </Button>
          </>
        }
      />

      <div className="flex items-center gap-2">
        <Checkbox id="show-all-payments" checked={showAll} onCheckedChange={(v) => setShowAll(v === true)} />
        <Label htmlFor="show-all-payments" className="font-normal text-muted-foreground">
          Mostrar pagamentos de todos os meses
        </Label>
      </div>

      {loading && payments.length === 0 ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <PaymentTable payments={visible} emptyText={showAll ? 'Nenhum pagamento cadastrado.' : 'Nenhum pagamento neste mês.'} />
      )}

      <PaymentFormDialog open={creating} onOpenChange={setCreating} />
    </div>
  )
}
