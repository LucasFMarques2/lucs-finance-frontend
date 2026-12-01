import { useState } from 'react'
import { NavLink, Outlet } from 'react-router'
import { LayoutDashboard, LogOut, Menu, Receipt, Wallet, X } from 'lucide-react'

import { useAppStore } from '@/app/store'
import { useAppData } from '@/app/useAppData'
import { Button } from '@/components/ui/button'
import { UserProfileDialog } from '@/features/user/components/UserProfileDialog'
import { cn } from '@/lib/utils'
import { Logo } from './Logo'

const navItems = [
  { to: '/', label: 'Visão geral', icon: LayoutDashboard, end: true },
  { to: '/faturas', label: 'Faturas', icon: Receipt, end: false },
  { to: '/pagamentos', label: 'Pagamentos', icon: Wallet, end: false },
]

export function AppLayout() {
  useAppData()

  const [profileOpen, setProfileOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-svh">
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 border-r border-sidebar-border bg-sidebar md:flex">
        <SidebarContent onOpenProfile={() => setProfileOpen(true)} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative flex h-full w-64 border-r border-sidebar-border bg-sidebar">
            <SidebarContent
              onNavigate={() => setMobileOpen(false)}
              onOpenProfile={() => {
                setMobileOpen(false)
                setProfileOpen(true)
              }}
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b px-4 py-3 md:hidden">
          <Logo />
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen((open) => !open)} aria-label="Menu">
            {mobileOpen ? <X /> : <Menu />}
          </Button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>

      <UserProfileDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </div>
  )
}

function SidebarContent({ onOpenProfile, onNavigate }: { onOpenProfile: () => void; onNavigate?: () => void }) {
  const profile = useAppStore((s) => s.profile)
  const logout = useAppStore((s) => s.logout)

  const initials =
    profile?.userName
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') ?? '?'

  return (
    <div className="flex w-full flex-col">
      <div className="px-5 py-5">
        <Logo />
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground transition',
                'hover:bg-sidebar-accent hover:text-foreground',
                isActive && 'bg-sidebar-accent text-foreground shadow-[inset_2px_0_0_0_var(--primary)]',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={cn('size-4', isActive ? 'text-primary' : 'text-muted-foreground')} />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 border-t border-sidebar-border p-3">
        <button
          type="button"
          onClick={onOpenProfile}
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-sidebar-accent"
          title="Editar meus dados"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
            {initials}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{profile?.userName ?? 'Carregando…'}</span>
            <span className="block truncate text-xs text-muted-foreground">{profile?.userEmail ?? ''}</span>
          </span>
        </button>

        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-3 px-2 text-muted-foreground hover:text-foreground"
          onClick={logout}
        >
          <LogOut /> Sair
        </Button>
      </div>
    </div>
  )
}
