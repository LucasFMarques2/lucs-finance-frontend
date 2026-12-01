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
import { daysInMonth, formatMonthLabel } from '@/lib/format'
import type { Period } from '../types'

type PeriodFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  period?: Period | null
}

export function PeriodFormDialog({ open, onOpenChange, period }: PeriodFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <PeriodForm period={period} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function PeriodForm({ period, onDone }: { period?: Period | null; onDone: () => void }) {
  const selectedMonth = useAppStore((s) => s.selectedMonth)
  const periods = useAppStore((s) => s.periods)
  const createPeriod = useAppStore((s) => s.createPeriod)
  const updatePeriod = useAppStore((s) => s.updatePeriod)

  const ym = period ? { year: period.year, month: period.month } : selectedMonth
  const lastDay = daysInMonth(ym)

  // sugestão para um período novo: começa logo depois do último existente
  const lastEnd = periods.length > 0 ? Math.max(...periods.map((p) => p.endDay)) : 0
  const suggestedStart = Math.min(lastEnd + 1, lastDay)

  const [startDay, setStartDay] = useState(String(period?.startDay ?? suggestedStart))
  const [endDay, setEndDay] = useState(String(period?.endDay ?? lastDay))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const input = { startDay: Number(startDay), endDay: Number(endDay) }

    if (input.startDay > input.endDay) {
      setErrors({ endDay: 'O dia final precisa ser maior ou igual ao inicial' })
      return
    }

    setErrors({})
    setLoading(true)
    try {
      if (period) {
        await updatePeriod(period, input)
        toast.success('Período atualizado')
      } else {
        await createPeriod(input)
        toast.success('Período criado')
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
    <>
      <DialogHeader>
        <DialogTitle>{period ? 'Editar período' : 'Novo período'}</DialogTitle>
        <DialogDescription>
          {formatMonthLabel(ym)} · as faturas entram no período pelo dia do vencimento.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Do dia" htmlFor="period-start" error={errors.startDay}>
            <Input
              id="period-start"
              type="number"
              min={1}
              max={lastDay}
              value={startDay}
              onChange={(e) => setStartDay(e.target.value)}
              required
              autoFocus
            />
          </FormField>
          <FormField label="Até o dia" htmlFor="period-end" error={errors.endDay}>
            <Input
              id="period-end"
              type="number"
              min={1}
              max={lastDay}
              value={endDay}
              onChange={(e) => setEndDay(e.target.value)}
              required
            />
          </FormField>
        </div>

        <p className="text-xs text-muted-foreground">
          Os dias são inclusivos e os períodos não podem se sobrepor. Ex.: 02–13 e 14–20.
        </p>

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={onDone} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading && <LoaderCircle className="animate-spin" />}
            {period ? 'Salvar' : 'Criar período'}
          </Button>
        </DialogFooter>
      </form>
    </>
  )
}
