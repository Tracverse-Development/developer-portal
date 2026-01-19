import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Code2, ArrowLeft } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { usePassportAuth } from '@/hooks/use-passport-auth'
import { useDeveloperAccount } from '@/hooks/use-developer-account'
import { useState } from 'react'

export const Route = createFileRoute('/sign-in')({
  component: SignInPage,
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: (search.redirect as string) || '/dashboard',
  }),
})

function SignInPage() {
  const navigate = useNavigate()
  const { redirect } = useSearch({ from: '/sign-in' })
  const { isAuthenticated, isCheckingSession, redirectToLogin, walletAddress } = usePassportAuth()
  const {
    isRegistered,
    hasDeveloperAccount,
    isLoading: isDeveloperLoading,
    register,
    isRegistering,
    registerError,
  } = useDeveloperAccount()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    website: '',
  })

  // If user is authenticated and has developer account, redirect
  useEffect(() => {
    if (isAuthenticated && hasDeveloperAccount && !isDeveloperLoading) {
      navigate({ to: redirect || '/dashboard' })
    }
  }, [isAuthenticated, hasDeveloperAccount, isDeveloperLoading, navigate, redirect])

  // Loading state
  if (isCheckingSession || isDeveloperLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500 mx-auto mb-4" />
          <p className="text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    )
  }

  // Not authenticated - redirect to Passport
  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-card/50 backdrop-blur border-border/50">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600">
                <Code2 className="h-6 w-6 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl">Welcome to Developer Portal</CardTitle>
            <CardDescription>
              Sign in with your Tracverse account to access the developer dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500"
              size="lg"
              onClick={() => redirectToLogin(window.location.href)}
            >
              Sign in with Passport
            </Button>
            <p className="text-center text-sm text-muted-foreground mt-4">
              Don't have an account?{' '}
              <a
                href="https://auth.tracverse.com/register"
                className="text-violet-400 hover:text-violet-300"
              >
                Create one
              </a>
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Authenticated but not registered as developer - show registration form
  if (isAuthenticated && !isRegistered) {
    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      if (!formData.name || !formData.email) return

      try {
        await register({
          name: formData.name,
          email: formData.email,
          company: formData.company || undefined,
          website: formData.website || undefined,
        })
        navigate({ to: redirect || '/dashboard' })
      } catch {
        // Error handled by useDeveloperAccount
      }
    }

    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <Link
              to="/"
              className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to home
            </Link>
            <CardTitle className="text-2xl">Complete Your Registration</CardTitle>
            <CardDescription>
              Create your developer account to start building on Tracverse
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {registerError && (
                <Alert variant="destructive">
                  <AlertDescription>{registerError.message}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="wallet">Connected Wallet</Label>
                <Input
                  id="wallet"
                  value={walletAddress || ''}
                  disabled
                  className="font-mono text-sm bg-muted"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="company">Company (optional)</Label>
                <Input
                  id="company"
                  placeholder="Your company"
                  value={formData.company}
                  onChange={(e) => setFormData((prev) => ({ ...prev, company: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">Website (optional)</Label>
                <Input
                  id="website"
                  type="url"
                  placeholder="https://example.com"
                  value={formData.website}
                  onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500"
                disabled={isRegistering || !formData.name || !formData.email}
              >
                {isRegistering ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  'Create Developer Account'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Fallback loading
  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
    </div>
  )
}
