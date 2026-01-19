import { Link } from '@tanstack/react-router'
import { Code2, Book, LayoutDashboard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { UserMenu } from '@/components/UserMenu'
import { usePassportAuth } from '@/hooks/use-passport-auth'
import { useDeveloperAccount } from '@/hooks/use-developer-account'

export default function Header() {
  const { isAuthenticated } = usePassportAuth()
  const { hasDeveloperAccount } = useDeveloperAccount()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between px-4 md:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-600">
            <Code2 className="h-5 w-5 text-white" />
          </div>
          <span className="hidden sm:inline-block text-lg">Developer Portal</span>
        </Link>

        {/* Navigation */}
        <nav className="flex items-center gap-1 md:gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/docs" className="text-muted-foreground hover:text-foreground">
              <Book className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Docs</span>
            </Link>
          </Button>

          {isAuthenticated && hasDeveloperAccount && (
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard" className="text-muted-foreground hover:text-foreground">
                <LayoutDashboard className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            </Button>
          )}

          <div className="ml-2">
            <UserMenu />
          </div>
        </nav>
      </div>
    </header>
  )
}
