import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Plus, AppWindow, Key, BarChart3, ExternalLink, Loader2 } from 'lucide-react'
import { devApi, developerKeys } from '@/lib/api'
import { useDeveloperAccount } from '@/hooks/use-developer-account'
import { formatNumber, formatRelativeTime } from '@/lib/utils'

interface Application {
  id: string
  name: string
  slug: string
  description?: string
  website?: string
  status: 'active' | 'suspended' | 'pending'
  tier: string
  usage: {
    currentMonth: number
  }
  limits: {
    requestsPerMinute: number
    requestsPerDay: number
    monthlyQuota: number
  }
  activeKeyCount: number
  createdAt: string
  updatedAt: string
}

interface AppsResponse {
  success: boolean
  applications: Application[]
  count: number
}

export const Route = createFileRoute('/_authenticated/apps/')({
  component: AppsListPage,
})

function AppsListPage() {
  const { developer } = useDeveloperAccount()

  const { data, isLoading, error } = useQuery({
    queryKey: developerKeys.apps(),
    queryFn: () => devApi<AppsResponse>('/apps'),
  })

  const apps = data?.applications || []

  const tierLimits: Record<string, { apps: number }> = {
    free: { apps: 3 },
    starter: { apps: 10 },
    pro: { apps: 25 },
    enterprise: { apps: 100 },
  }

  const maxApps = tierLimits[developer?.tier || 'free']?.apps || 3
  const canCreateApp = apps.length < maxApps

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Applications</h1>
          <p className="text-muted-foreground">
            Manage your applications and API keys
          </p>
        </div>
        <Button asChild disabled={!canCreateApp}>
          <Link to="/apps/new">
            <Plus className="h-4 w-4 mr-2" />
            New Application
          </Link>
        </Button>
      </div>

      {/* Usage indicator */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">
              Applications: {apps.length} / {maxApps}
            </span>
            <Badge variant="outline" className="capitalize">
              {developer?.tier || 'free'} tier
            </Badge>
          </div>
          <Progress value={(apps.length / maxApps) * 100} className="h-2" />
          {!canCreateApp && (
            <p className="text-sm text-muted-foreground mt-2">
              You've reached the maximum number of applications for your tier.{' '}
              <a href="#" className="text-violet-400 hover:underline">
                Upgrade your plan
              </a>{' '}
              to create more.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Apps Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
        </div>
      ) : error ? (
        <Card className="bg-destructive/10 border-destructive/20">
          <CardContent className="pt-6 text-center">
            <p className="text-destructive">Failed to load applications. Please try again.</p>
          </CardContent>
        </Card>
      ) : apps.length === 0 ? (
        <Card className="bg-card/50 border-dashed">
          <CardContent className="pt-6 text-center py-16">
            <AppWindow className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No applications yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Applications let you organize your API keys and track usage. Create your first one to
              get started.
            </p>
            <Button asChild>
              <Link to="/apps/new">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Application
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {apps.map((app) => (
            <ApplicationCard key={app.id} app={app} />
          ))}
        </div>
      )}
    </div>
  )
}

function ApplicationCard({ app }: { app: Application }) {
  const usagePercent = app.limits?.monthlyQuota
    ? Math.round((app.usage?.currentMonth / app.limits.monthlyQuota) * 100)
    : 0

  return (
    <Link to={`/apps/${app.id}`}>
      <Card className="bg-card/50 backdrop-blur border-border/50 hover:border-violet-500/50 transition-all cursor-pointer h-full">
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <CardTitle className="text-xl truncate">{app.name}</CardTitle>
              <CardDescription className="font-mono text-xs mt-1">{app.slug}</CardDescription>
            </div>
            <Badge
              variant={app.status === 'active' ? 'default' : 'secondary'}
              className={app.status === 'active' ? 'bg-green-500/20 text-green-400 shrink-0' : 'shrink-0'}
            >
              {app.status}
            </Badge>
          </div>
          {app.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-2">{app.description}</p>
          )}
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <Key className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {app.activeKeyCount || 0} API key{app.activeKeyCount !== 1 ? 's' : ''}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{formatNumber(app.usage?.currentMonth || 0)} req</span>
              </div>
            </div>

            {/* Usage Progress */}
            <div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span>Monthly Usage</span>
                <span>{usagePercent}%</span>
              </div>
              <Progress value={usagePercent} className="h-1.5" />
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <span className="text-xs text-muted-foreground">
                Created {formatRelativeTime(app.createdAt)}
              </span>
              {app.website && (
                <a
                  href={app.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                >
                  <ExternalLink className="h-3 w-3" />
                  Website
                </a>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
