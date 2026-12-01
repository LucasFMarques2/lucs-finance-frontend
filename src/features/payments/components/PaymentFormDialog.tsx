import { useState, type FormEvent } from 'react'
import { LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'

import { useAppStore } from '@/app/store'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { FormField } from '@/components/shared/FormField'
import { parseApiError } from '@/lib/errors'
import { todayIso } from '@/lib/format'
import type { Payment } from '../types'

type PaymentFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  payment?: Payment | null
}

export function PaymentFormDialog({ open, onOpenChange, payment }: PaymentFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{payment ? 'Editar pagamento' : 'Novo pagamento'}</DialogTitle>
          <DialogDescription className="sr-only">Registre um dinheiro que entrou.</DialogDescription>
        </DialogHeader>
        <PaymentForm payment={payment} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function PaymentForm({ payment, onDone }: { payment?: Payment | null; onDone: () => void }) {
  const createPayment = useAppStore((s) => s.createPayment)
  const updatePayment = useAppStore((s) => s.updatePayment)

  const [value, setValue] = useState(payment ? String(payment.value) : '')
  const [dayOfPayment, setDayOfPayment] = useState(payment?.dayOfPayment ?? todayIso())
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setErrors({})
    setLoading(true)

    const input = { value: Number(value), dayOfPayment }

    try {
      if (payment) {
        await updatePayment(payment.id, input)
        toast.success('Pagamento atualizado')
      } else {
        await createPayment(input)
        toast.success('Pagamento registrado')
      }
      onDone()
    } catch (error) {
      const parsed = parseApiError(error)
      setErrors(parsed.fieldErrors)
      toast.error(parsed.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Valor (R$)" htmlFor="payment-value" error={errors.value}>
          <Input
            id="payment-value"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.01"
            placeholder="0,00"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            required
            autoFocus
          />
        </FormField>

        <FormField label="Data" htmlFor="payment-date" error={errors.dayOfPayment}>
          <Input
            id="payment-date"
            type="date"
            value={dayOfPayment}
            onChange={(e) => setDayOfPayment(e.target.value)}
            required
          />
        </FormField>
      </div>

      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onDone} disabled={loading}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading && <LoaderCircle className="animate-spin" />}
          {payment ? 'Salvar' : 'Registrar'}
        </Button>
      </DialogFooter>
    </form>
  )
}
