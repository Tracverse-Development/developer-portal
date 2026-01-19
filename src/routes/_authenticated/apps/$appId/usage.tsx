import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ArrowLeft, Loader2, BarChart3, Clock, AlertTriangle, Activity } from 'lucide-react'
import { devApi, developerKeys, type ApiError } from '@/lib/api'
import { formatNumber, formatDuration } from '@/lib/utils'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'

interface UsageSummary {
  totalRequests: number
  totalErrors: number
  avgResponseTime: number
  errorRate: string
  totalBytesIn: number
  totalBytesOut: number
  rateLimitHits: number
  statusCodes: {
    '2xx': number
    '3xx': number
    '4xx': number
    '5xx': number
  }
}

interface TimelinePoint {
  hour?: string
  day?: string
  requests: number
  errors: number
}

interface EndpointStats {
  endpoint: string
  method: string
  requests: number
  errors: number
  avgResponseTime: number
  errorRate: number
}

interface UsageResponse {
  success: boolean
  usage: {
    summary: UsageSummary
    timeline: TimelinePoint[]
    byEndpoint: EndpointStats[]
    limits: {
      requestsPerMinute: number
      requestsPerDay: number
      monthlyQuota: number
    }
    currentMonthUsage: number
    monthlyQuota: number
    quotaUsedPercent: string
  }
}

export const Route = createFileRoute('/_authenticated/apps/$appId/usage')({
  component: UsagePage,
})

function UsagePage() {
  const { appId } = Route.useParams()
  const [timeRange, setTimeRange] = useState<'hourly' | 'daily'>('hourly')

  const { data, isLoading, error } = useQuery({
    queryKey: developerKeys.appUsage(appId, { timeRange }),
    queryFn: () =>
      devApi<UsageResponse>(
        `/apps/${appId}/usage?${timeRange === 'daily' ? 'days=30' : 'hours=24'}`
      ),
  })

  const usage = data?.usage

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </div>
    )
  }

  if (error || !usage) {
    return (
      <div className="space-y-4">
        <Link
          to={`/apps/${appId}`}
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Application
        </Link>
        <Card className="bg-destructive/10 border-destructive/20">
          <CardContent className="pt-6 text-center">
            <p className="text-destructive">Failed to load usage data.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const quotaPercent = parseFloat(usage.quotaUsedPercent) || 0

  return (
    <div className="space-y-8">
      {/* Back Link */}
      <Link
        to={`/apps/${appId}`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Application
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Usage Analytics</h1>
        <p className="text-muted-foreground">Monitor your API usage and performance</p>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<BarChart3 className="h-5 w-5" />}
          label="Total Requests"
          value={formatNumber(usage.summary.totalRequests)}
          color="violet"
        />
        <StatCard
          icon={<AlertTriangle className="h-5 w-5" />}
          label="Errors"
          value={formatNumber(usage.summary.totalErrors)}
          subtitle={`${usage.summary.errorRate}% error rate`}
          color="red"
        />
        <StatCard
          icon={<Clock className="h-5 w-5" />}
          label="Avg Response Time"
          value={formatDuration(usage.summary.avgResponseTime)}
          color="blue"
        />
        <StatCard
          icon={<Activity className="h-5 w-5" />}
          label="Rate Limit Hits"
          value={formatNumber(usage.summary.rateLimitHits)}
          color="yellow"
        />
      </div>

      {/* Monthly Quota */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Monthly Quota</CardTitle>
          <CardDescription>
            {formatNumber(usage.currentMonthUsage)} of {formatNumber(usage.monthlyQuota)} requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress
            value={quotaPercent}
            className={`h-3 ${quotaPercent > 90 ? '[&>div]:bg-red-500' : quotaPercent > 75 ? '[&>div]:bg-yellow-500' : ''}`}
          />
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>{quotaPercent.toFixed(1)}% used</span>
            <span>{formatNumber(usage.monthlyQuota - usage.currentMonthUsage)} remaining</span>
          </div>
        </CardContent>
      </Card>

      {/* Timeline Chart */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Request Timeline</CardTitle>
              <CardDescription>API requests over time</CardDescription>
            </div>
            <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as 'hourly' | 'daily')}>
              <TabsList>
                <TabsTrigger value="hourly">24 Hours</TabsTrigger>
                <TabsTrigger value="daily">30 Days</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={usage.timeline}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis
                  dataKey={timeRange === 'daily' ? 'day' : 'hour'}
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                  tickFormatter={(value) => {
                    if (!value) return ''
                    const date = new Date(value)
                    return timeRange === 'daily'
                      ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                      : date.toLocaleTimeString('en-US', { hour: 'numeric' })
                  }}
                />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  labelFormatter={(value) => {
                    if (!value) return ''
                    const date = new Date(value)
                    return date.toLocaleString()
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="requests"
                  stroke="hsl(262, 83%, 58%)"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="errors"
                  stroke="hsl(0, 84%, 60%)"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Status Codes */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Response Status Codes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <StatusCodeCard code="2xx" count={usage.summary.statusCodes['2xx']} color="green" />
            <StatusCodeCard code="3xx" count={usage.summary.statusCodes['3xx']} color="blue" />
            <StatusCodeCard code="4xx" count={usage.summary.statusCodes['4xx']} color="yellow" />
            <StatusCodeCard code="5xx" count={usage.summary.statusCodes['5xx']} color="red" />
          </div>
        </CardContent>
      </Card>

      {/* Endpoints Table */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Top Endpoints</CardTitle>
          <CardDescription>Most used API endpoints</CardDescription>
        </CardHeader>
        <CardContent>
          {usage.byEndpoint.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No endpoint data available</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Endpoint</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead className="text-right">Requests</TableHead>
                  <TableHead className="text-right">Errors</TableHead>
                  <TableHead className="text-right">Avg Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usage.byEndpoint.slice(0, 10).map((endpoint, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-mono text-sm">{endpoint.endpoint}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        {endpoint.method}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{formatNumber(endpoint.requests)}</TableCell>
                    <TableCell className="text-right">
                      {endpoint.errors > 0 ? (
                        <span className="text-red-400">{formatNumber(endpoint.errors)}</span>
                      ) : (
                        formatNumber(endpoint.errors)
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatDuration(endpoint.avgResponseTime)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  subtitle,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string
  subtitle?: string
  color: 'violet' | 'red' | 'blue' | 'yellow'
}) {
  const colorClasses = {
    violet: 'bg-violet-500/10 text-violet-400',
    red: 'bg-red-500/10 text-red-400',
    blue: 'bg-blue-500/10 text-blue-400',
    yellow: 'bg-yellow-500/10 text-yellow-400',
  }

  return (
    <Card className="bg-card/50 backdrop-blur border-border/50">
      <CardContent className="pt-6">
        <div className="flex items-center gap-3 mb-3">
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${colorClasses[color]}`}>
            {icon}
          </div>
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
      </CardContent>
    </Card>
  )
}

function StatusCodeCard({
  code,
  count,
  color,
}: {
  code: string
  count: number
  color: 'green' | 'blue' | 'yellow' | 'red'
}) {
  const colorClasses = {
    green: 'bg-green-500/20 text-green-400 border-green-500/20',
    blue: 'bg-blue-500/20 text-blue-400 border-blue-500/20',
    yellow: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/20',
    red: 'bg-red-500/20 text-red-400 border-red-500/20',
  }

  return (
    <div className={`p-4 rounded-lg border ${colorClasses[color]}`}>
      <div className="text-2xl font-bold">{formatNumber(count)}</div>
      <div className="text-sm">{code}</div>
    </div>
  )
}
