import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  ArrowLeft,
  Key,
  Plus,
  Copy,
  Check,
  MoreVertical,
  RotateCcw,
  Trash2,
  Settings,
  BarChart3,
  ExternalLink,
  Loader2,
  AlertTriangle,
  Eye,
  EyeOff,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { devApi, developerKeys, type ApiError } from '@/lib/api'
import { formatNumber, formatRelativeTime, copyToClipboard } from '@/lib/utils'
import { toast } from 'sonner'

interface ApiKey {
  id: string
  keyPrefix: string
  name: string
  type: 'production' | 'test'
  status: 'active' | 'revoked' | 'expired'
  permissions: string[]
  expiresAt?: string
  lastUsedAt?: string
  usageCount: number
  createdAt: string
}

interface Application {
  id: string
  name: string
  slug: string
  description?: string
  website?: string
  status: 'active' | 'suspended' | 'pending'
  tier: string
  limits: {
    requestsPerMinute: number
    requestsPerDay: number
    monthlyQuota: number
  }
  usage: {
    currentMonth: number
    lastResetAt?: string
  }
  metadata?: {
    logo?: string
    category?: string
  }
  apiKeys: ApiKey[]
  createdAt: string
  updatedAt: string
}

interface AppResponse {
  success: boolean
  application: Application
}

interface CreateKeyResponse {
  success: boolean
  apiKey: ApiKey
  secretKey: string
  warning: string
}

export const Route = createFileRoute('/_authenticated/apps/$appId/')({
  component: AppDetailsPage,
})

function AppDetailsPage() {
  const { appId } = Route.useParams()
  const queryClient = useQueryClient()
  const [createKeyOpen, setCreateKeyOpen] = useState(false)
  const [newKeySecret, setNewKeySecret] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const { data, isLoading, error } = useQuery({
    queryKey: developerKeys.app(appId),
    queryFn: () => devApi<AppResponse>(`/apps/${appId}`),
  })

  const app = data?.application

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </div>
    )
  }

  if (error || !app) {
    return (
      <div className="space-y-4">
        <Link
          to="/apps"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Applications
        </Link>
        <Alert variant="destructive">
          <AlertDescription>Failed to load application. Please try again.</AlertDescription>
        </Alert>
      </div>
    )
  }

  const usagePercent = app.limits?.monthlyQuota
    ? Math.round((app.usage?.currentMonth / app.limits.monthlyQuota) * 100)
    : 0

  const handleCopyKey = async () => {
    if (newKeySecret) {
      const success = await copyToClipboard(newKeySecret)
      if (success) {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
        toast.success('API key copied to clipboard')
      }
    }
  }

  const closeKeyDialog = () => {
    setNewKeySecret(null)
    setCreateKeyOpen(false)
  }

  return (
    <div className="space-y-8">
      {/* Back Link */}
      <Link
        to="/apps"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Applications
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{app.name}</h1>
            <Badge
              variant={app.status === 'active' ? 'default' : 'secondary'}
              className={app.status === 'active' ? 'bg-green-500/20 text-green-400' : ''}
            >
              {app.status}
            </Badge>
          </div>
          <p className="text-muted-foreground font-mono text-sm mt-1">{app.slug}</p>
          {app.description && <p className="text-muted-foreground mt-2">{app.description}</p>}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to={`/apps/${appId}/usage`}>
              <BarChart3 className="h-4 w-4 mr-2" />
              Usage
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to={`/apps/${appId}/settings`}>
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Link>
          </Button>
        </div>
      </div>

      {/* Usage Stats */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Monthly Usage</CardTitle>
          <CardDescription>
            {formatNumber(app.usage?.currentMonth || 0)} of {formatNumber(app.limits.monthlyQuota)}{' '}
            requests used this month
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={usagePercent} className="h-3" />
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>{usagePercent}% used</span>
            <span>{formatNumber(app.limits.monthlyQuota - (app.usage?.currentMonth || 0))} remaining</span>
          </div>
        </CardContent>
      </Card>

      {/* API Keys */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold">API Keys</h2>
            <p className="text-sm text-muted-foreground">
              Manage your application's API keys
            </p>
          </div>
          <Dialog open={createKeyOpen || !!newKeySecret} onOpenChange={newKeySecret ? undefined : setCreateKeyOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Key
              </Button>
            </DialogTrigger>
            {newKeySecret ? (
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-500" />
                    API Key Created
                  </DialogTitle>
                  <DialogDescription>
                    Copy your API key now. You won't be able to see it again.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <Alert className="bg-yellow-500/10 border-yellow-500/20">
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    <AlertDescription className="text-yellow-200">
                      Store this key securely. It will not be displayed again.
                    </AlertDescription>
                  </Alert>
                  <div className="relative">
                    <Input
                      value={newKeySecret}
                      readOnly
                      className="pr-12 font-mono text-sm"
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      className="absolute right-1 top-1/2 -translate-y-1/2"
                      onClick={handleCopyKey}
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={closeKeyDialog}>Done</Button>
                </DialogFooter>
              </DialogContent>
            ) : (
              <CreateKeyDialogContent
                appId={appId}
                onSuccess={(secretKey) => {
                  setNewKeySecret(secretKey)
                  queryClient.invalidateQueries({ queryKey: developerKeys.app(appId) })
                }}
              />
            )}
          </Dialog>
        </div>

        {app.apiKeys?.length === 0 ? (
          <Card className="bg-card/50 border-dashed">
            <CardContent className="pt-6 text-center py-12">
              <Key className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">No API keys yet</h3>
              <p className="text-muted-foreground mb-4">
                Create an API key to start making requests.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {app.apiKeys.map((key) => (
              <ApiKeyCard key={key.id} apiKey={key} appId={appId} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function CreateKeyDialogContent({
  appId,
  onSuccess,
}: {
  appId: string
  onSuccess: (secretKey: string) => void
}) {
  const [formData, setFormData] = useState({
    name: 'API Key',
    type: 'production' as 'production' | 'test',
    permissions: ['read', 'write'] as string[],
  })

  const createMutation = useMutation({
    mutationFn: () =>
      devApi<CreateKeyResponse>(`/apps/${appId}/keys`, {
        method: 'POST',
        body: JSON.stringify(formData),
      }),
    onSuccess: (data) => {
      onSuccess(data.secretKey)
    },
    onError: (error: ApiError) => {
      toast.error(error.message || 'Failed to create API key')
    },
  })

  const handlePermissionChange = (permission: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      permissions: checked
        ? [...prev.permissions, permission]
        : prev.permissions.filter((p) => p !== permission),
    }))
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Create API Key</DialogTitle>
        <DialogDescription>Generate a new API key for this application.</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="key-name">Name</Label>
          <Input
            id="key-name"
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          />
        </div>

        <div className="space-y-2">
          <Label>Type</Label>
          <Select
            value={formData.type}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, type: value as 'production' | 'test' }))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="production">Production</SelectItem>
              <SelectItem value="test">Test</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Permissions</Label>
          <div className="space-y-2">
            {['read', 'write', 'delete'].map((perm) => (
              <div key={perm} className="flex items-center space-x-2">
                <Checkbox
                  id={`perm-${perm}`}
                  checked={formData.permissions.includes(perm)}
                  onCheckedChange={(checked) => handlePermissionChange(perm, !!checked)}
                />
                <Label htmlFor={`perm-${perm}`} className="capitalize font-normal">
                  {perm}
                </Label>
              </div>
            ))}
          </div>
        </div>
      </div>
      <DialogFooter>
        <Button
          onClick={() => createMutation.mutate()}
          disabled={createMutation.isPending || !formData.name}
        >
          {createMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Creating...
            </>
          ) : (
            'Create Key'
          )}
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}

function ApiKeyCard({ apiKey, appId }: { apiKey: ApiKey; appId: string }) {
  const queryClient = useQueryClient()
  const [showRevoke, setShowRevoke] = useState(false)
  const [rotatedKey, setRotatedKey] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const revokeMutation = useMutation({
    mutationFn: () =>
      devApi(`/apps/${appId}/keys/${apiKey.id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: developerKeys.app(appId) })
      toast.success('API key revoked')
      setShowRevoke(false)
    },
    onError: (error: ApiError) => {
      toast.error(error.message || 'Failed to revoke key')
    },
  })

  const rotateMutation = useMutation({
    mutationFn: () =>
      devApi<CreateKeyResponse>(`/apps/${appId}/keys/${apiKey.id}/rotate`, { method: 'POST' }),
    onSuccess: (data) => {
      setRotatedKey(data.secretKey)
      queryClient.invalidateQueries({ queryKey: developerKeys.app(appId) })
      toast.success('API key rotated')
    },
    onError: (error: ApiError) => {
      toast.error(error.message || 'Failed to rotate key')
    },
  })

  const handleCopyPrefix = async () => {
    const success = await copyToClipboard(apiKey.keyPrefix)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleCopyRotated = async () => {
    if (rotatedKey) {
      const success = await copyToClipboard(rotatedKey)
      if (success) {
        toast.success('Copied to clipboard')
      }
    }
  }

  return (
    <>
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardContent className="pt-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium">{apiKey.name}</span>
                <Badge
                  variant="outline"
                  className={
                    apiKey.type === 'production'
                      ? 'bg-violet-500/20 text-violet-400 border-violet-500/20'
                      : 'bg-yellow-500/20 text-yellow-400 border-yellow-500/20'
                  }
                >
                  {apiKey.type}
                </Badge>
                <Badge
                  variant="outline"
                  className={
                    apiKey.status === 'active'
                      ? 'bg-green-500/20 text-green-400 border-green-500/20'
                      : apiKey.status === 'revoked'
                        ? 'bg-red-500/20 text-red-400 border-red-500/20'
                        : 'bg-gray-500/20 text-gray-400 border-gray-500/20'
                  }
                >
                  {apiKey.status}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <code className="text-sm text-muted-foreground font-mono">{apiKey.keyPrefix}...</code>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={handleCopyPrefix}>
                  {copied ? (
                    <Check className="h-3 w-3 text-green-500" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </Button>
              </div>
              <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                <span>Created {formatRelativeTime(apiKey.createdAt)}</span>
                {apiKey.lastUsedAt && <span>Last used {formatRelativeTime(apiKey.lastUsedAt)}</span>}
                <span>{formatNumber(apiKey.usageCount)} requests</span>
              </div>
            </div>
            {apiKey.status === 'active' && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => rotateMutation.mutate()}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Rotate Key
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setShowRevoke(true)}
                    className="text-red-400 focus:text-red-300"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Revoke Key
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Revoke Confirmation */}
      <AlertDialog open={showRevoke} onOpenChange={setShowRevoke}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revoke API Key?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. Any applications using this key will immediately lose
              access.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => revokeMutation.mutate()}
              className="bg-red-500 hover:bg-red-600"
            >
              {revokeMutation.isPending ? 'Revoking...' : 'Revoke Key'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Rotated Key Display */}
      <Dialog open={!!rotatedKey} onOpenChange={() => setRotatedKey(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Key Rotated Successfully</DialogTitle>
            <DialogDescription>
              Your old key has been revoked. Copy your new key now.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Alert className="bg-yellow-500/10 border-yellow-500/20">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              <AlertDescription className="text-yellow-200">
                This key will not be displayed again.
              </AlertDescription>
            </Alert>
            <div className="relative">
              <Input value={rotatedKey || ''} readOnly className="pr-12 font-mono text-sm" />
              <Button
                size="sm"
                variant="ghost"
                className="absolute right-1 top-1/2 -translate-y-1/2"
                onClick={handleCopyRotated}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setRotatedKey(null)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
