import type { ReactNode } from 'react'

import { Logo } from '@/components/layout/Logo'

/** Moldura das telas de login e cadastro. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 py-10">
      {/* brilho azul de fundo */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />

      <div className="relative w-full max-w-sm space-y-8">
        <Logo className="justify-center" />

        <div className="rounded-xl border bg-card/80 p-6 shadow-2xl shadow-black/30 backdrop-blur">
          <div className="mb-6 space-y-1">
            <h1 className="text-xl font-semibold">{title}</h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
