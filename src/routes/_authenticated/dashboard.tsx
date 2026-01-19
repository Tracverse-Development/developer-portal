import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { AppWindow, Key, BarChart3, Plus, ArrowRight, Zap, Book } from 'lucide-react'
import { useDeveloperAccount } from '@/hooks/use-developer-account'
import { devApi, developerKeys } from '@/lib/api'
import { formatNumber, formatRelativeTime } from '@/lib/utils'

interface Application {
  id: string
  name: string
  slug: string
  status: string
  tier: string
  usage: {
    currentMonth: number
  }
  limits: {
    monthlyQuota: number
  }
  activeKeyCount: number
  createdAt: string
}

interface AppsResponse {
  success: boolean
  applications: Application[]
  count: number
}

export const Route = createFileRoute('/_authenticated/dashboard')({
  component: DashboardPage,
})

function DashboardPage() {
  const { developer } = useDeveloperAccount()

  // Fetch applications
  const { data: appsData, isLoading: appsLoading } = useQuery({
    queryKey: developerKeys.apps(),
    queryFn: () => devApi<AppsResponse>('/apps'),
  })

  const apps = appsData?.applications || []
  const totalApps = apps.length
  const totalKeys = apps.reduce((sum, app) => sum + (app.activeKeyCount || 0), 0)
  const totalRequests = apps.reduce((sum, app) => sum + (app.usage?.currentMonth || 0), 0)

  const tierLimits: Record<string, { apps: number }> = {
    free: { apps: 3 },
    starter: { apps: 10 },
    pro: { apps: 25 },
    enterprise: { apps: 100 },
  }

  const maxApps = tierLimits[developer?.tier || 'free']?.apps || 3

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {developer?.name?.split(' ')[0] || 'Developer'}
        </h1>
        <p className="text-muted-foreground">
          Here's an overview of your applications and usage.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          icon={<AppWindow className="h-5 w-5" />}
          label="Applications"
          value={totalApps}
          subtitle={`${maxApps - totalApps} remaining on ${developer?.tier || 'free'} tier`}
        />
        <StatCard
          icon={<Key className="h-5 w-5" />}
          label="Active API Keys"
          value={totalKeys}
          subtitle="Across all applications"
        />
        <StatCard
          icon={<BarChart3 className="h-5 w-5" />}
          label="Requests This Month"
          value={formatNumber(totalRequests)}
          subtitle="Total API calls"
        />
      </div>

      <Separator />

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <QuickActionCard
            icon={<Plus className="h-5 w-5" />}
            title="Create Application"
            description="Set up a new app with API keys"
            href="/apps/new"
          />
          <QuickActionCard
            icon={<Book className="h-5 w-5" />}
            title="View Documentation"
            description="Learn how to use the API"
            href="/docs"
          />
          <QuickActionCard
            icon={<Zap className="h-5 w-5" />}
            title="API Reference"
            description="Explore all endpoints"
            href="https://api.tracverse.com/api-docs"
            external
          />
        </div>
      </div>

      <Separator />

      {/* Recent Applications */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Your Applications</h2>
          <Button variant="outline" size="sm" asChild>
            <Link to="/apps">
              View All
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>

        {appsLoading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <Card key={i} className="bg-card/50 animate-pulse">
                <CardContent className="pt-6">
                  <div className="h-6 bg-muted rounded w-1/2 mb-2" />
                  <div className="h-4 bg-muted rounded w-1/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : apps.length === 0 ? (
          <Card className="bg-card/50 border-dashed">
            <CardContent className="pt-6 text-center py-12">
              <AppWindow className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">No applications yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first application to start using the API.
              </p>
              <Button asChild>
                <Link to="/apps/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Application
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {apps.slice(0, 4).map((app) => (
              <AppCard key={app.id} app={app} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  subtitle,
}: {
  icon: React.ReactNode
  label: string
  value: number | string
  subtitle: string
}) {
  return (
    <Card className="bg-card/50 backdrop-blur border-border/50">
      <CardContent className="pt-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
            {icon}
          </div>
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
        <div className="text-3xl font-bold">{value}</div>
        <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
      </CardContent>
    </Card>
  )
}

function QuickActionCard({
  icon,
  title,
  description,
  href,
  external,
}: {
  icon: React.ReactNode
  title: string
  description: string
  href: string
  external?: boolean
}) {
  const content = (
    <Card className="bg-card/50 backdrop-blur border-border/50 hover:border-violet-500/50 transition-colors cursor-pointer group">
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400 group-hover:bg-violet-500/20 transition-colors">
            {icon}
          </div>
          <div className="flex-1">
            <h3 className="font-semibold group-hover:text-violet-400 transition-colors">
              {title}
            </h3>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-violet-400 transition-colors" />
        </div>
      </CardContent>
    </Card>
  )

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    )
  }

  return <Link to={href}>{content}</Link>
}

function AppCard({ app }: { app: Application }) {
  const usagePercent = app.limits?.monthlyQuota
    ? Math.round((app.usage?.currentMonth / app.limits.monthlyQuota) * 100)
    : 0

  return (
    <Link to={`/apps/${app.id}`}>
      <Card className="bg-card/50 backdrop-blur border-border/50 hover:border-violet-500/50 transition-colors cursor-pointer">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-lg">{app.name}</CardTitle>
              <CardDescription className="font-mono text-xs">{app.slug}</CardDescription>
            </div>
            <Badge
              variant={app.status === 'active' ? 'default' : 'secondary'}
              className={
                app.status === 'active' ? 'bg-green-500/20 text-green-400' : ''
              }
            >
              {app.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {app.activeKeyCount || 0} API key{app.activeKeyCount !== 1 ? 's' : ''}
            </span>
            <span className="text-muted-foreground">
              {formatNumber(app.usage?.currentMonth || 0)} requests ({usagePercent}%)
            </span>
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-violet-500 rounded-full transition-all"
              style={{ width: `${Math.min(usagePercent, 100)}%` }}
            />
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
