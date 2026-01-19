import { createFileRoute, Outlet, redirect, Link, useLocation } from '@tanstack/react-router'
import { usePassportAuth } from '@/hooks/use-passport-auth'
import { useDeveloperAccount } from '@/hooks/use-developer-account'
import { Loader2, LayoutDashboard, AppWindow, Settings, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/_authenticated')({
  component: AuthenticatedLayout,
})

function AuthenticatedLayout() {
  const { isAuthenticated, isCheckingSession } = usePassportAuth()
  const { hasDeveloperAccount, isLoading: isDeveloperLoading } = useDeveloperAccount()
  const location = useLocation()

  // Loading state
  if (isCheckingSession || isDeveloperLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500 mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  // Not authenticated - redirect to sign in
  if (!isAuthenticated) {
    window.location.href = `/sign-in?redirect=${encodeURIComponent(location.pathname)}`
    return null
  }

  // Authenticated but no developer account - redirect to sign in to register
  if (!hasDeveloperAccount) {
    window.location.href = `/sign-in?redirect=${encodeURIComponent(location.pathname)}`
    return null
  }

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/apps', label: 'Applications', icon: AppWindow },
    { href: '/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="container max-w-screen-xl px-4 md:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-64 shrink-0">
          <nav className="sticky top-24 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname.startsWith(item.href)
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-violet-500/10 text-violet-400'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                  {isActive && <ChevronRight className="h-4 w-4 ml-auto" />}
                </Link>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
