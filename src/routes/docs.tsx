import { createFileRoute } from '@tanstack/react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Key, Shield, Zap, Code2, Terminal, Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { copyToClipboard } from '@/lib/utils'

export const Route = createFileRoute('/docs')({
  component: DocsPage,
})

function DocsPage() {
  return (
    <div className="container max-w-screen-xl px-4 md:px-8 py-12">
      {/* Header */}
      <div className="mb-12">
        <Badge variant="secondary" className="mb-4">
          Documentation
        </Badge>
        <h1 className="text-4xl font-bold mb-4">API Documentation</h1>
        <p className="text-lg text-muted-foreground max-w-2xl">
          Learn how to integrate with the Tracverse API. This guide covers authentication, rate
          limits, and common use cases.
        </p>
      </div>

      <div className="grid lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <nav className="lg:col-span-1">
          <div className="sticky top-24 space-y-2">
            <h3 className="font-semibold mb-4">On this page</h3>
            <a href="#getting-started" className="block text-muted-foreground hover:text-foreground">
              Getting Started
            </a>
            <a href="#authentication" className="block text-muted-foreground hover:text-foreground">
              Authentication
            </a>
            <a href="#rate-limits" className="block text-muted-foreground hover:text-foreground">
              Rate Limits
            </a>
            <a href="#endpoints" className="block text-muted-foreground hover:text-foreground">
              API Endpoints
            </a>
            <a href="#examples" className="block text-muted-foreground hover:text-foreground">
              Code Examples
            </a>
            <a href="#errors" className="block text-muted-foreground hover:text-foreground">
              Error Handling
            </a>
          </div>
        </nav>

        {/* Content */}
        <div className="lg:col-span-3 space-y-12">
          {/* Getting Started */}
          <section id="getting-started">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Zap className="h-6 w-6 text-violet-400" />
              Getting Started
            </h2>
            <Card className="bg-card/50 backdrop-blur border-border/50">
              <CardContent className="pt-6">
                <ol className="list-decimal list-inside space-y-4 text-muted-foreground">
                  <li>
                    <strong className="text-foreground">Create a Developer Account</strong> - Sign in
                    with your Tracverse account and complete the developer registration.
                  </li>
                  <li>
                    <strong className="text-foreground">Create an Application</strong> - Each
                    application gets its own set of API keys and usage tracking.
                  </li>
                  <li>
                    <strong className="text-foreground">Generate an API Key</strong> - Create a
                    production or test key. Save the secret key securely - it's only shown once.
                  </li>
                  <li>
                    <strong className="text-foreground">Make API Requests</strong> - Include your API
                    key in the <code className="px-1 py-0.5 bg-muted rounded">X-API-Key</code>{' '}
                    header.
                  </li>
                </ol>
              </CardContent>
            </Card>
          </section>

          <Separator />

          {/* Authentication */}
          <section id="authentication">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Key className="h-6 w-6 text-violet-400" />
              Authentication
            </h2>
            <Card className="bg-card/50 backdrop-blur border-border/50">
              <CardHeader>
                <CardTitle>API Key Authentication</CardTitle>
                <CardDescription>
                  All API requests must include your API key in the request header.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Include your API key in the <code className="px-1 py-0.5 bg-muted rounded">X-API-Key</code>{' '}
                  header:
                </p>
                <CodeBlock
                  code={`curl -X GET "https://api.tracverse.com/api/v1/assets" \\
  -H "X-API-Key: sk_live_your_api_key_here" \\
  -H "Content-Type: application/json"`}
                  language="bash"
                />
                <div className="grid sm:grid-cols-2 gap-4 mt-6">
                  <div className="p-4 rounded-lg border border-border/50 bg-muted/20">
                    <Badge className="bg-violet-500/20 text-violet-400 mb-2">Production</Badge>
                    <p className="text-sm text-muted-foreground">
                      Keys prefixed with <code className="px-1 py-0.5 bg-muted rounded">sk_live_</code>{' '}
                      for production use.
                    </p>
                  </div>
                  <div className="p-4 rounded-lg border border-border/50 bg-muted/20">
                    <Badge className="bg-yellow-500/20 text-yellow-400 mb-2">Test</Badge>
                    <p className="text-sm text-muted-foreground">
                      Keys prefixed with <code className="px-1 py-0.5 bg-muted rounded">sk_test_</code>{' '}
                      for development.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <Separator />

          {/* Rate Limits */}
          <section id="rate-limits">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Shield className="h-6 w-6 text-violet-400" />
              Rate Limits
            </h2>
            <Card className="bg-card/50 backdrop-blur border-border/50">
              <CardHeader>
                <CardTitle>Rate Limit Tiers</CardTitle>
                <CardDescription>
                  Rate limits are applied per API key to ensure fair usage.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4">Tier</th>
                        <th className="text-left py-3 px-4">Requests/Minute</th>
                        <th className="text-left py-3 px-4">Requests/Day</th>
                        <th className="text-left py-3 px-4">Monthly Quota</th>
                      </tr>
                    </thead>
                    <tbody className="text-muted-foreground">
                      <tr className="border-b border-border/50">
                        <td className="py-3 px-4">Free</td>
                        <td className="py-3 px-4">10</td>
                        <td className="py-3 px-4">1,000</td>
                        <td className="py-3 px-4">10,000</td>
                      </tr>
                      <tr className="border-b border-border/50">
                        <td className="py-3 px-4">Starter</td>
                        <td className="py-3 px-4">60</td>
                        <td className="py-3 px-4">10,000</td>
                        <td className="py-3 px-4">100,000</td>
                      </tr>
                      <tr className="border-b border-border/50">
                        <td className="py-3 px-4">Pro</td>
                        <td className="py-3 px-4">300</td>
                        <td className="py-3 px-4">100,000</td>
                        <td className="py-3 px-4">1,000,000</td>
                      </tr>
                      <tr>
                        <td className="py-3 px-4">Enterprise</td>
                        <td className="py-3 px-4">1,000</td>
                        <td className="py-3 px-4">1,000,000</td>
                        <td className="py-3 px-4">10,000,000</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-sm text-muted-foreground mt-4">
                  When rate limited, the API returns a 429 status code with a{' '}
                  <code className="px-1 py-0.5 bg-muted rounded">Retry-After</code> header.
                </p>
              </CardContent>
            </Card>
          </section>

          <Separator />

          {/* Code Examples */}
          <section id="examples">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Code2 className="h-6 w-6 text-violet-400" />
              Code Examples
            </h2>
            <Card className="bg-card/50 backdrop-blur border-border/50">
              <CardContent className="pt-6">
                <Tabs defaultValue="curl">
                  <TabsList className="mb-4">
                    <TabsTrigger value="curl">cURL</TabsTrigger>
                    <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                    <TabsTrigger value="python">Python</TabsTrigger>
                  </TabsList>
                  <TabsContent value="curl">
                    <CodeBlock
                      code={`# List all assets
curl -X GET "https://api.tracverse.com/api/v1/assets" \\
  -H "X-API-Key: sk_live_your_key" \\
  -H "Content-Type: application/json"

# Get a specific asset by UAL
curl -X GET "https://api.tracverse.com/api/v1/assets/did:dkg:base:84532/0x123..." \\
  -H "X-API-Key: sk_live_your_key"

# Create a new asset
curl -X POST "https://api.tracverse.com/api/v1/assets" \\
  -H "X-API-Key: sk_live_your_key" \\
  -H "Content-Type: application/json" \\
  -d '{"content": {"title": "My Asset", "data": {...}}}'`}
                      language="bash"
                    />
                  </TabsContent>
                  <TabsContent value="javascript">
                    <CodeBlock
                      code={`const API_KEY = 'sk_live_your_key';
const BASE_URL = 'https://api.tracverse.com/api/v1';

// List all assets
const response = await fetch(\`\${BASE_URL}/assets\`, {
  headers: {
    'X-API-Key': API_KEY,
    'Content-Type': 'application/json',
  },
});
const assets = await response.json();

// Create a new asset
const newAsset = await fetch(\`\${BASE_URL}/assets\`, {
  method: 'POST',
  headers: {
    'X-API-Key': API_KEY,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    content: {
      title: 'My Asset',
      data: { /* your data */ },
    },
  }),
});`}
                      language="javascript"
                    />
                  </TabsContent>
                  <TabsContent value="python">
                    <CodeBlock
                      code={`import requests

API_KEY = 'sk_live_your_key'
BASE_URL = 'https://api.tracverse.com/api/v1'

headers = {
    'X-API-Key': API_KEY,
    'Content-Type': 'application/json',
}

# List all assets
response = requests.get(f'{BASE_URL}/assets', headers=headers)
assets = response.json()

# Create a new asset
new_asset = requests.post(
    f'{BASE_URL}/assets',
    headers=headers,
    json={
        'content': {
            'title': 'My Asset',
            'data': { # your data },
        },
    },
)`}
                      language="python"
                    />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </section>

          <Separator />

          {/* Error Handling */}
          <section id="errors">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Terminal className="h-6 w-6 text-violet-400" />
              Error Handling
            </h2>
            <Card className="bg-card/50 backdrop-blur border-border/50">
              <CardHeader>
                <CardTitle>Error Codes</CardTitle>
                <CardDescription>Common error codes and their meanings.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <ErrorRow
                    code="401"
                    name="Unauthorized"
                    description="Invalid or missing API key."
                  />
                  <ErrorRow
                    code="403"
                    name="Forbidden"
                    description="The API key doesn't have permission for this action."
                  />
                  <ErrorRow
                    code="404"
                    name="Not Found"
                    description="The requested resource doesn't exist."
                  />
                  <ErrorRow
                    code="429"
                    name="Too Many Requests"
                    description="Rate limit exceeded. Check the Retry-After header."
                  />
                  <ErrorRow
                    code="500"
                    name="Internal Server Error"
                    description="Something went wrong on our end. Please try again."
                  />
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </div>
  )
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const success = await copyToClipboard(code)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="relative group">
      <pre className="code-block overflow-x-auto text-sm">
        <code className={`language-${language}`}>{code}</code>
      </pre>
      <Button
        variant="ghost"
        size="sm"
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={handleCopy}
      >
        {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
      </Button>
    </div>
  )
}

function ErrorRow({
  code,
  name,
  description,
}: {
  code: string
  name: string
  description: string
}) {
  return (
    <div className="flex items-start gap-4 p-3 rounded-lg border border-border/50 bg-muted/20">
      <Badge variant="outline" className="font-mono shrink-0">
        {code}
      </Badge>
      <div>
        <p className="font-medium">{name}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
