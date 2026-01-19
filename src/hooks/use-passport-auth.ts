import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useCallback, useRef } from 'react'
import { useAuthStore, type PassportUser } from '../stores/auth-store'

// Cookie helpers (no external dependency needed)
const cookies = {
  get: (name: string): string | undefined => {
    if (typeof document === 'undefined') return undefined
    const value = `; ${document.cookie}`
    const parts = value.split(`; ${name}=`)
    if (parts.length === 2) return parts.pop()?.split(';').shift()
    return undefined
  },
  set: (
    name: string,
    value: string,
    options: { path?: string; secure?: boolean; sameSite?: string } = {}
  ) => {
    if (typeof document === 'undefined') return
    let cookie = `${name}=${value}`
    if (options.path) cookie += `; path=${options.path}`
    if (options.secure) cookie += '; secure'
    if (options.sameSite) cookie += `; samesite=${options.sameSite}`
    document.cookie = cookie
  },
  remove: (name: string, options: { path?: string } = {}) => {
    if (typeof document === 'undefined') return
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT${options.path ? `; path=${options.path}` : ''}`
  },
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.tracverse.com'
const PASSPORT_URL = import.meta.env.VITE_PASSPORT_URL || 'https://auth.tracverse.com'

/**
 * Passport SSO Authentication Hook for Developer Portal
 *
 * Automatically checks for existing Passport session (omni_session cookie)
 * and logs the user in without requiring wallet connection.
 *
 * Note: omni_session and omni_refresh are HttpOnly cookies - JavaScript cannot see them.
 * The browser sends them automatically with credentials: 'include' requests.
 */
export function usePassportAuth() {
  const { login, logout, setLoading, user, isAuthenticated, clearAll } = useAuthStore()
  const queryClient = useQueryClient()
  const hasCheckedRef = useRef(false)

  // Helper to refresh access token
  const refreshAccessToken = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      })
      return response.ok
    } catch {
      return false
    }
  }, [])

  // Session verification query
  const {
    data: sessionData,
    isLoading,
    error,
    refetch,
    isFetched,
  } = useQuery({
    queryKey: ['passport', 'verify'],
    queryFn: async () => {
      // ALWAYS make the request - HttpOnly cookies are sent automatically by the browser
      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/verify`, {
          method: 'GET',
          credentials: 'include', // CRITICAL: sends HttpOnly cookies
          headers: { 'Content-Type': 'application/json' },
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))

          // Session revoked
          if (errorData.code === 'SESSION_REVOKED' || errorData.code === 'TOKEN_REVOKED') {
            return { valid: false, user: null, revoked: true }
          }

          // Token expired - try refresh
          if (errorData.code === 'TOKEN_EXPIRED' || errorData.error?.includes('expired')) {
            const refreshed = await refreshAccessToken()
            if (refreshed) {
              const retryResponse = await fetch(`${API_BASE_URL}/api/auth/verify`, {
                method: 'GET',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
              })
              if (retryResponse.ok) {
                const data = await retryResponse.json()
                if (data.success && data.user) {
                  return {
                    valid: true,
                    user: data.user,
                    walletAddress: data.walletAddress || data.user.walletAddress || data.user.creator,
                  }
                }
              }
            }
            return { valid: false, user: null }
          }

          return { valid: false, user: null }
        }

        const data = await response.json()
        if (data.success && data.user) {
          return {
            valid: true,
            user: data.user,
            walletAddress: data.walletAddress || data.user.walletAddress || data.user.creator,
          }
        }
        return { valid: false, user: null }
      } catch (err) {
        console.debug('[PassportAuth] Session check failed:', err)
        return { valid: false, user: null }
      }
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 15 * 60 * 1000,
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchInterval: isAuthenticated ? 10 * 60 * 1000 : false,
    retry: false,
  })

  // Handle session data changes
  useEffect(() => {
    if (isLoading || sessionData === undefined) return

    // Handle revoked session
    if (sessionData?.revoked && isAuthenticated) {
      console.log('[PassportAuth] Session revoked - logging out')
      cookies.remove('omni_acc', { path: '/' })
      clearAll()
      queryClient.clear()
      window.location.href = `${PASSPORT_URL}/login?reason=session_revoked&redirect=${encodeURIComponent(window.location.origin)}`
      return
    }

    // Valid session - log in
    if (sessionData?.valid && sessionData.user) {
      const passportUser = sessionData.user as PassportUser
      const walletAddress =
        sessionData.walletAddress ||
        passportUser.walletAddress ||
        passportUser.creator ||
        (passportUser.linkedProviders as Record<string, { address?: string }>)?.wallet?.address

      // Set omni_acc cookie (NOT HttpOnly - for client-side wallet display)
      const existingCookie = cookies.get('omni_acc')
      if (walletAddress && existingCookie !== walletAddress) {
        cookies.set('omni_acc', walletAddress, {
          path: '/',
          secure: true,
          sameSite: 'none',
        })
        console.log('[PassportAuth] Set omni_acc cookie')
      }

      // Map to standard user format
      const normalizedUser: PassportUser = {
        _id: passportUser._id,
        passportId: passportUser.passportId,
        username: passportUser.username,
        oid: passportUser.oid,
        avatar: passportUser.avatar || passportUser.thumbnail,
        thumbnail: passportUser.thumbnail,
        bio: passportUser.bio,
        role: passportUser.role || 'user',
        isVerified: passportUser.isVerified,
        walletAddress: walletAddress,
        creator: walletAddress,
        platformAccess: passportUser.platformAccess,
        primaryAuthMethod: passportUser.primaryAuthMethod,
        linkedProviders: passportUser.linkedProviders,
        createdAt: passportUser.createdAt,
        lastLogin: passportUser.lastLogin,
      }

      // Only update if not already logged in with same user
      if (!isAuthenticated || user?.passportId !== normalizedUser.passportId) {
        console.log('[PassportAuth] Auto-login via Passport session:', normalizedUser.passportId)
        login(normalizedUser)
      }

      hasCheckedRef.current = true
    } else if (sessionData?.valid === false && !hasCheckedRef.current) {
      console.log('[PassportAuth] No valid session')
      cookies.remove('omni_acc', { path: '/' })
      if (isAuthenticated) logout()
      hasCheckedRef.current = true
    }
  }, [sessionData, isLoading, login, logout, clearAll, isAuthenticated, user?.passportId, queryClient])

  // Clear loading state
  useEffect(() => {
    if (isFetched && !isLoading) setLoading(false)
  }, [isFetched, isLoading, setLoading])

  // Redirect to Passport login
  const redirectToLogin = useCallback((returnUrl?: string) => {
    const redirectUrl = returnUrl || window.location.href
    window.location.href = `${PASSPORT_URL}/login?redirect=${encodeURIComponent(redirectUrl)}&platform=developer-portal`
  }, [])

  // Logout via Passport
  const passportLogout = useCallback(
    async (redirectUrl?: string) => {
      try {
        await fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: 'POST',
          credentials: 'include',
        })
      } catch (err) {
        console.error('[PassportAuth] Logout failed:', err)
      }

      cookies.remove('omni_acc', { path: '/' })
      clearAll()
      queryClient.clear()

      const redirect = redirectUrl || window.location.origin
      window.location.href = `${PASSPORT_URL}/logout?redirect=${encodeURIComponent(redirect)}`
    },
    [clearAll, queryClient]
  )

  return {
    user,
    isAuthenticated,
    isCheckingSession: isLoading,
    hasPassportSession: sessionData?.valid ?? false,
    walletAddress: sessionData?.walletAddress || user?.walletAddress,
    error,
    redirectToLogin,
    passportLogout,
    refetch,
  }
}

export default usePassportAuth
