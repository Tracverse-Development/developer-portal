const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://api.tracverse.com'

export interface ApiError extends Error {
  code?: string
  status?: number
}

/**
 * Developer Portal API client
 *
 * All requests include credentials for cookie-based authentication.
 */
export async function devApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}/api/developers${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error: ApiError = new Error(data.message || data.error || 'API request failed')
    error.code = data.code
    error.status = response.status
    throw error
  }

  return data
}

/**
 * Generic API client for other endpoints
 */
export async function api<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error: ApiError = new Error(data.message || data.error || 'API request failed')
    error.code = data.code
    error.status = response.status
    throw error
  }

  return data
}

/**
 * Query key factory for React Query
 */
export const developerKeys = {
  all: ['developer'] as const,
  profile: () => [...developerKeys.all, 'profile'] as const,
  check: (wallet: string) => [...developerKeys.all, 'check', wallet] as const,
  apps: () => [...developerKeys.all, 'apps'] as const,
  app: (id: string) => [...developerKeys.apps(), id] as const,
  appKeys: (id: string) => [...developerKeys.app(id), 'keys'] as const,
  appKey: (appId: string, keyId: string) => [...developerKeys.appKeys(appId), keyId] as const,
  appUsage: (id: string, params?: Record<string, unknown>) =>
    [...developerKeys.app(id), 'usage', params] as const,
}
