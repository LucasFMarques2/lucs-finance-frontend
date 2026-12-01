import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'

import { useAppStore } from '@/app/store'
import { Button } from '@/components/ui/button'
import { currentYearMonth, formatMonthLabel, monthKey } from '@/lib/format'

export function MonthSwitcher() {
  const selectedMonth = useAppStore((s) => s.selectedMonth)
  const shiftSelectedMonth = useAppStore((s) => s.shiftSelectedMonth)
  const setSelectedMonth = useAppStore((s) => s.setSelectedMonth)

  const isCurrent = monthKey(selectedMonth) === monthKey(currentYearMonth())

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center rounded-lg border bg-card p-0.5">
        <Button variant="ghost" size="icon-sm" onClick={() => shiftSelectedMonth(-1)} title="Mês anterior">
          <ChevronLeft />
        </Button>
        <div className="flex min-w-44 items-center justify-center gap-2 px-2 text-sm font-medium">
          <CalendarDays className="size-4 text-primary" />
          {formatMonthLabel(selectedMonth)}
        </div>
        <Button variant="ghost" size="icon-sm" onClick={() => shiftSelectedMonth(1)} title="Próximo mês">
          <ChevronRight />
        </Button>
      </div>
      {!isCurrent && (
        <Button variant="ghost" size="sm" onClick={() => setSelectedMonth(currentYearMonth())}>
          Hoje
        </Button>
      )}
    </div>
  )
}
