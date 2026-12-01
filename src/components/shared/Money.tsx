import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'

export function Money({ value, signed = false, className }: { value: number; signed?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        'tabular',
        signed && value > 0 && 'text-success',
        signed && value < 0 && 'text-destructive',
        className,
      )}
    >
      {formatMoney(value)}
    </span>
  )
}
