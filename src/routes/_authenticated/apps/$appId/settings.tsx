import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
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
import { ArrowLeft, Loader2, Trash2, AlertTriangle } from 'lucide-react'
import { devApi, developerKeys, type ApiError } from '@/lib/api'
import { toast } from 'sonner'

interface Application {
  id: string
  name: string
  slug: string
  description?: string
  website?: string
  callbackUrls?: string[]
  status: string
  metadata?: {
    category?: string
  }
}

interface AppResponse {
  success: boolean
  application: Application
}

export const Route = createFileRoute('/_authenticated/apps/$appId/settings')({
  component: AppSettingsPage,
})

function AppSettingsPage() {
  const { appId } = Route.useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data, isLoading, error } = useQuery({
    queryKey: developerKeys.app(appId),
    queryFn: () => devApi<AppResponse>(`/apps/${appId}`),
  })

  const app = data?.application

  const [formData, setFormData] = useState<Partial<Application>>({})
  const [hasChanges, setHasChanges] = useState(false)

  // Initialize form data when app loads
  useState(() => {
    if (app) {
      setFormData({
        name: app.name,
        description: app.description || '',
        website: app.website || '',
      })
    }
  })

  const updateMutation = useMutation({
    mutationFn: (data: Partial<Application>) =>
      devApi<AppResponse>(`/apps/${appId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: developerKeys.app(appId) })
      queryClient.invalidateQueries({ queryKey: developerKeys.apps() })
      toast.success('Application updated')
      setHasChanges(false)
    },
    onError: (error: ApiError) => {
      toast.error(error.message || 'Failed to update application')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => devApi(`/apps/${appId}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: developerKeys.apps() })
      toast.success('Application deleted')
      navigate({ to: '/apps' })
    },
    onError: (error: ApiError) => {
      toast.error(error.message || 'Failed to delete application')
    },
  })

  const handleInputChange = (field: keyof Application, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setHasChanges(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateMutation.mutate(formData)
  }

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
          to={`/apps/${appId}`}
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Application
        </Link>
        <Alert variant="destructive">
          <AlertDescription>Failed to load application settings.</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Back Link */}
      <Link
        to={`/apps/${appId}`}
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to {app.name}
      </Link>

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Application Settings</h1>
        <p className="text-muted-foreground">Manage your application configuration</p>
      </div>

      {/* Settings Form */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
          <CardDescription>Update your application details</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Application Name</Label>
              <Input
                id="name"
                defaultValue={app.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input id="slug" value={app.slug} disabled className="bg-muted" />
              <p className="text-xs text-muted-foreground">Slugs cannot be changed</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                defaultValue={app.description || ''}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">Website URL</Label>
              <Input
                id="website"
                type="url"
                defaultValue={app.website || ''}
                onChange={(e) => handleInputChange('website', e.target.value)}
              />
            </div>

            <Button type="submit" disabled={updateMutation.isPending || !hasChanges}>
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="bg-red-500/5 border-red-500/20">
        <CardHeader>
          <CardTitle className="text-red-400">Danger Zone</CardTitle>
          <CardDescription>Irreversible actions for this application</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Delete Application</p>
              <p className="text-sm text-muted-foreground">
                This will permanently delete the application and revoke all API keys.
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    Delete Application?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete{' '}
                    <strong>{app.name}</strong> and revoke all associated API keys. Any applications
                    using these keys will immediately lose access.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteMutation.mutate()}
                    className="bg-red-500 hover:bg-red-600"
                  >
                    {deleteMutation.isPending ? 'Deleting...' : 'Delete Application'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
