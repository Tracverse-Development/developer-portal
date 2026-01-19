import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, User, Building, Globe, Github, Twitter } from 'lucide-react'
import { useDeveloperAccount } from '@/hooks/use-developer-account'
import { usePassportAuth } from '@/hooks/use-passport-auth'
import { formatAddress, formatDate } from '@/lib/utils'
import { toast } from 'sonner'
import { type ApiError } from '@/lib/api'

export const Route = createFileRoute('/_authenticated/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  const { developer, updateProfile, isUpdating, updateError } = useDeveloperAccount()
  const { walletAddress } = usePassportAuth()

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    website: '',
    bio: '',
    github: '',
    twitter: '',
  })
  const [hasChanges, setHasChanges] = useState(false)

  // Initialize form data when developer loads
  useEffect(() => {
    if (developer) {
      setFormData({
        name: developer.name || '',
        company: developer.company || '',
        website: developer.website || '',
        bio: developer.metadata?.bio || '',
        github: developer.metadata?.github || '',
        twitter: developer.metadata?.twitter || '',
      })
    }
  }, [developer])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setHasChanges(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await updateProfile({
        name: formData.name,
        company: formData.company || undefined,
        website: formData.website || undefined,
        metadata: {
          bio: formData.bio || undefined,
          github: formData.github || undefined,
          twitter: formData.twitter || undefined,
        },
      } as any)
      toast.success('Profile updated successfully')
      setHasChanges(false)
    } catch {
      // Error handled by hook
    }
  }

  if (!developer) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </div>
    )
  }

  const tierInfo: Record<string, { label: string; color: string }> = {
    free: { label: 'Free', color: 'bg-gray-500/20 text-gray-400' },
    starter: { label: 'Starter', color: 'bg-blue-500/20 text-blue-400' },
    pro: { label: 'Pro', color: 'bg-violet-500/20 text-violet-400' },
    enterprise: { label: 'Enterprise', color: 'bg-yellow-500/20 text-yellow-400' },
  }

  const tier = tierInfo[developer.tier] || tierInfo.free

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Account Settings</h1>
        <p className="text-muted-foreground">Manage your developer profile</p>
      </div>

      {/* Account Info */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Account Information</CardTitle>
          <CardDescription>Your account details and subscription</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-muted-foreground">Wallet Address</Label>
              <p className="font-mono text-sm mt-1">{formatAddress(walletAddress)}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Email</Label>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-sm">{developer.email}</p>
                {developer.emailVerified ? (
                  <Badge variant="outline" className="bg-green-500/20 text-green-400 border-green-500/20">
                    Verified
                  </Badge>
                ) : (
                  <Badge variant="outline" className="bg-yellow-500/20 text-yellow-400 border-yellow-500/20">
                    Unverified
                  </Badge>
                )}
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Tier</Label>
              <div className="mt-1">
                <Badge className={tier.color}>{tier.label}</Badge>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Member Since</Label>
              <p className="text-sm mt-1">{formatDate(developer.createdAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Form */}
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Profile</CardTitle>
          <CardDescription>Update your public profile information</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {updateError && (
              <Alert variant="destructive">
                <AlertDescription>
                  {(updateError as ApiError).message || 'Failed to update profile'}
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">
                <User className="h-4 w-4 inline mr-2" />
                Name
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="company">
                <Building className="h-4 w-4 inline mr-2" />
                Company
              </Label>
              <Input
                id="company"
                value={formData.company}
                onChange={(e) => handleInputChange('company', e.target.value)}
                placeholder="Your company name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="website">
                <Globe className="h-4 w-4 inline mr-2" />
                Website
              </Label>
              <Input
                id="website"
                type="url"
                value={formData.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
                placeholder="https://example.com"
              />
            </div>

            <Separator />

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                placeholder="Tell us about yourself..."
                rows={3}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground text-right">
                {formData.bio.length}/500
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="github">
                  <Github className="h-4 w-4 inline mr-2" />
                  GitHub Username
                </Label>
                <Input
                  id="github"
                  value={formData.github}
                  onChange={(e) => handleInputChange('github', e.target.value)}
                  placeholder="username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="twitter">
                  <Twitter className="h-4 w-4 inline mr-2" />
                  Twitter/X Handle
                </Label>
                <Input
                  id="twitter"
                  value={formData.twitter}
                  onChange={(e) => handleInputChange('twitter', e.target.value)}
                  placeholder="@username"
                />
              </div>
            </div>

            <Button type="submit" disabled={isUpdating || !hasChanges}>
              {isUpdating ? (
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
    </div>
  )
}
