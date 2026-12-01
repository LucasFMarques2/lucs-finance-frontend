import { DollarSign } from 'lucide-react'

import { cn } from '@/lib/utils'

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5 select-none', className)}>
      <div className="flex size-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-[#2f5fd0] shadow-lg shadow-primary/25">
        <DollarSign className="size-5 text-white" strokeWidth={2.75} />
      </div>
      {!compact && (
        <span className="text-lg font-semibold tracking-tight">
          Lucks<span className="text-primary">Finance</span>
        </span>
      )}
    </div>
  )
}
