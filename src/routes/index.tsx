import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Key,
  BarChart3,
  Shield,
  Zap,
  Code2,
  Globe,
  ArrowRight,
  Check,
  Sparkles,
} from 'lucide-react'
import { usePassportAuth } from '@/hooks/use-passport-auth'
import { useDeveloperAccount } from '@/hooks/use-developer-account'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  const navigate = useNavigate()
  const { isAuthenticated, redirectToLogin } = usePassportAuth()
  const { hasDeveloperAccount } = useDeveloperAccount()

  // Smart navigation based on auth state
  const handleGetStarted = () => {
    if (isAuthenticated && hasDeveloperAccount) {
      navigate({ to: '/dashboard' })
    } else if (isAuthenticated) {
      navigate({ to: '/sign-in' })
    } else {
      redirectToLogin()
    }
  }

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        {/* Background gradient */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-b from-violet-500/10 via-transparent to-transparent" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-500/20 rounded-full blur-3xl opacity-20" />
        </div>

        <div className="container max-w-screen-xl px-4 md:px-8">
          <div className="flex flex-col items-center text-center">
            <Badge variant="secondary" className="mb-6">
              <Sparkles className="w-3 h-3 mr-1" />
              Now in Public Beta
            </Badge>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              Build on{' '}
              <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
                Tracverse
              </span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10">
              Access the Decentralized Knowledge Graph through our powerful APIs. Create applications,
              manage API keys, and build the next generation of knowledge-powered apps.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              {isAuthenticated && hasDeveloperAccount ? (
                <Button size="lg" asChild>
                  <Link to="/dashboard">
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              ) : isAuthenticated ? (
                // Authenticated via Passport but no developer account - go to registration
                <Button
                  size="lg"
                  asChild
                  className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500"
                >
                  <Link to="/sign-in">
                    Complete Registration
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              ) : (
                // Not authenticated - redirect to Passport
                <Button
                  size="lg"
                  onClick={() => redirectToLogin()}
                  className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500"
                >
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
              <Button size="lg" variant="outline" asChild>
                <Link to="/docs">View Documentation</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 border-t border-border/40">
        <div className="container max-w-screen-xl px-4 md:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to build</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our developer platform provides all the tools and infrastructure you need to integrate
              with the Tracverse ecosystem.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={<Key className="h-6 w-6" />}
              title="API Key Management"
              description="Generate and manage API keys with fine-grained permissions. Support for both production and test environments."
            />
            <FeatureCard
              icon={<BarChart3 className="h-6 w-6" />}
              title="Usage Analytics"
              description="Monitor your API usage in real-time with detailed analytics, request logs, and performance metrics."
            />
            <FeatureCard
              icon={<Shield className="h-6 w-6" />}
              title="Secure by Default"
              description="Industry-standard security with rate limiting, key rotation, and comprehensive audit logs."
            />
            <FeatureCard
              icon={<Zap className="h-6 w-6" />}
              title="High Performance"
              description="Built for scale with low-latency endpoints and global CDN distribution for fast responses."
            />
            <FeatureCard
              icon={<Code2 className="h-6 w-6" />}
              title="Developer Experience"
              description="Comprehensive documentation, code examples, and SDKs to get you started quickly."
            />
            <FeatureCard
              icon={<Globe className="h-6 w-6" />}
              title="Multi-Chain Support"
              description="Access knowledge assets across multiple blockchains including Base, Gnosis, and NeuroWeb."
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 border-t border-border/40">
        <div className="container max-w-screen-xl px-4 md:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Simple, transparent pricing</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Start for free and scale as you grow. No hidden fees.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <PricingCard
              name="Free"
              price="$0"
              description="Perfect for getting started"
              features={[
                '3 applications',
                '10,000 requests/month',
                '10 req/min rate limit',
                'Community support',
              ]}
              buttonText={isAuthenticated && hasDeveloperAccount ? 'Go to Dashboard' : isAuthenticated ? 'Complete Registration' : 'Get Started'}
              onButtonClick={handleGetStarted}
            />
            <PricingCard
              name="Starter"
              price="$29"
              description="For growing projects"
              features={[
                '10 applications',
                '100,000 requests/month',
                '60 req/min rate limit',
                'Email support',
              ]}
              buttonText="Coming Soon"
              disabled
            />
            <PricingCard
              name="Pro"
              price="$99"
              description="For production apps"
              features={[
                '25 applications',
                '1M requests/month',
                '300 req/min rate limit',
                'Priority support',
              ]}
              popular
              buttonText="Coming Soon"
              disabled
            />
            <PricingCard
              name="Enterprise"
              price="Custom"
              description="For large-scale deployments"
              features={[
                'Unlimited applications',
                'Custom rate limits',
                'SLA guarantees',
                'Dedicated support',
              ]}
              buttonText="Contact Sales"
              disabled
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 border-t border-border/40">
        <div className="container max-w-screen-xl px-4 md:px-8">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600/20 to-purple-600/20 border border-violet-500/20 p-8 md:p-16">
            <div className="absolute inset-0 bg-gradient-to-r from-violet-500/10 to-purple-500/10" />
            <div className="relative text-center">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to get started?</h2>
              <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
                Join hundreds of developers building on the Tracverse ecosystem.
              </p>
              {isAuthenticated && hasDeveloperAccount ? (
                <Button size="lg" asChild>
                  <Link to="/dashboard">
                    Go to Dashboard
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              ) : isAuthenticated ? (
                <Button
                  size="lg"
                  asChild
                  className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500"
                >
                  <Link to="/sign-in">
                    Complete Registration
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              ) : (
                <Button
                  size="lg"
                  onClick={() => redirectToLogin()}
                  className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500"
                >
                  Create Your First App
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <Card className="bg-card/50 backdrop-blur border-border/50 hover:border-border transition-colors">
      <CardHeader>
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400 mb-4">
          {icon}
        </div>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-muted-foreground">{description}</CardDescription>
      </CardContent>
    </Card>
  )
}

function PricingCard({
  name,
  price,
  description,
  features,
  popular,
  buttonText,
  onButtonClick,
  disabled,
}: {
  name: string
  price: string
  description: string
  features: string[]
  popular?: boolean
  buttonText: string
  onButtonClick?: () => void
  disabled?: boolean
}) {
  return (
    <Card
      className={`relative bg-card/50 backdrop-blur border-border/50 ${popular ? 'border-violet-500/50 shadow-lg shadow-violet-500/10' : ''}`}
    >
      {popular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="bg-violet-500 text-white hover:bg-violet-500">Most Popular</Badge>
        </div>
      )}
      <CardHeader className="text-center pb-2">
        <CardTitle className="text-lg">{name}</CardTitle>
        <div className="mt-4">
          <span className="text-4xl font-bold">{price}</span>
          {price !== 'Custom' && <span className="text-muted-foreground">/month</span>}
        </div>
        <CardDescription className="mt-2">{description}</CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <ul className="space-y-3 mb-6">
          {features.map((feature, index) => (
            <li key={index} className="flex items-center gap-2 text-sm">
              <Check className="h-4 w-4 text-green-500 shrink-0" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <Button
          className="w-full"
          variant={popular ? 'default' : 'outline'}
          onClick={onButtonClick}
          disabled={disabled}
        >
          {buttonText}
        </Button>
      </CardContent>
    </Card>
  )
}
