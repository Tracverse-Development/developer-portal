import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { LogOut, Copy, Check, Shield, Loader2, Settings, LayoutDashboard } from 'lucide-react'
import { usePassportAuth } from '@/hooks/use-passport-auth'
import { useDeveloperAccount } from '@/hooks/use-developer-account'
import { formatAddress, getInitials, copyToClipboard } from '@/lib/utils'
import { Link } from '@tanstack/react-router'

export function UserMenu() {
  const { user, isAuthenticated, isCheckingSession, redirectToLogin, passportLogout, walletAddress } =
    usePassportAuth()
  const { developer, hasDeveloperAccount } = useDeveloperAccount()
  const [copied, setCopied] = useState(false)

  const handleCopyAddress = async () => {
    if (walletAddress) {
      const success = await copyToClipboard(walletAddress)
      if (success) {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    }
  }

  // Loading state
  if (isCheckingSession) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 rounded-full border border-white/10 bg-white/5">
        <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
        <span className="text-sm text-zinc-400 hidden sm:inline">Checking...</span>
      </div>
    )
  }

  // Not authenticated - show sign in button
  if (!isAuthenticated) {
    return (
      <Button
        onClick={() => redirectToLogin()}
        className="rounded-md bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white border-0"
      >
        <Shield className="mr-2 h-4 w-4" />
        Sign In
      </Button>
    )
  }

  // Authenticated - show user menu
  const displayName = developer?.name || user?.username || 'Developer'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="flex items-center gap-2 px-3 py-2 h-auto rounded-full border border-white/10 bg-white/5 hover:bg-white/10 hover:border-white/20 transition-all"
        >
          <Avatar className="h-7 w-7">
            <AvatarImage src={developer?.metadata?.avatar || user?.avatar} alt="User avatar" />
            <AvatarFallback className="bg-gradient-to-br from-violet-500 to-cyan-500 text-white text-xs">
              {getInitials(displayName, walletAddress)}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium text-white hidden sm:inline">
            {formatAddress(walletAddress)}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 bg-zinc-900 border-zinc-800">
        <DropdownMenuLabel className="text-zinc-400">
          <div className="flex flex-col space-y-1">
            <span className="font-medium text-white">{displayName}</span>
            <button
              onClick={handleCopyAddress}
              className="flex items-center gap-2 text-xs font-mono text-zinc-500 hover:text-zinc-300 transition-colors w-fit"
            >
              <span>{formatAddress(walletAddress)}</span>
              {copied ? <Check className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
            </button>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-zinc-800" />
        {hasDeveloperAccount && (
          <>
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link to="/dashboard" className="flex items-center">
                <LayoutDashboard className="h-4 w-4 mr-2" />
                Dashboard
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="cursor-pointer">
              <Link to="/settings" className="flex items-center">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-zinc-800" />
          </>
        )}
        <DropdownMenuItem
          onClick={() => passportLogout()}
          className="text-red-400 focus:text-red-300 focus:bg-red-500/10 cursor-pointer"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default UserMenu
