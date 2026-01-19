import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { devApi, developerKeys, type ApiError } from '@/lib/api'
import { toast } from 'sonner'

interface CreateAppResponse {
  success: boolean
  application: {
    id: string
    name: string
    slug: string
  }
}

export const Route = createFileRoute('/_authenticated/apps/new')({
  component: NewAppPage,
})

function NewAppPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    website: '',
    category: 'web' as 'web' | 'mobile' | 'api' | 'other',
  })

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      return devApi<CreateAppResponse>('/apps', {
        method: 'POST',
        body: JSON.stringify({
          name: data.name,
          description: data.description || undefined,
          website: data.website || undefined,
          metadata: {
            category: data.category,
          },
        }),
      })
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: developerKeys.apps() })
      toast.success('Application created successfully')
      navigate({ to: `/apps/${data.application.id}` })
    },
    onError: (error: ApiError) => {
      if (error.code === 'app_limit_reached') {
        toast.error('You have reached the maximum number of applications for your tier.')
      } else {
        toast.error(error.message || 'Failed to create application')
      }
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) return
    createMutation.mutate(formData)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Back Link */}
      <Link
        to="/apps"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Applications
      </Link>

      {/* Form Card */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle className="text-2xl">Create New Application</CardTitle>
          <CardDescription>
            Applications help you organize your API keys and track usage. Each application can have
            multiple API keys.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {createMutation.error && (
              <Alert variant="destructive">
                <AlertDescription>
                  {(createMutation.error as ApiError).message || 'Failed to create application'}
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Application Name *</Label>
              <Input
                id="name"
                placeholder="My Awesome App"
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                required
              />
              <p className="text-xs text-muted-foreground">
                A unique slug will be generated from the name
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="What does your application do?"
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">Website URL</Label>
              <Input
                id="website"
                type="url"
                placeholder="https://example.com"
                value={formData.website}
                onChange={(e) => setFormData((prev) => ({ ...prev, website: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, category: value as typeof formData.category }))
                }
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="web">Web Application</SelectItem>
                  <SelectItem value="mobile">Mobile App</SelectItem>
                  <SelectItem value="api">API / Backend</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={createMutation.isPending || !formData.name.trim()}
                className="flex-1"
              >
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Application'
                )}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link to="/apps">Cancel</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
