import { create } from 'zustand'

export interface PassportUser {
  _id: string
  passportId: string
  username?: string
  oid?: string
  avatar?: string
  thumbnail?: string
  bio?: string
  role?: string
  isVerified?: boolean
  walletAddress?: string
  creator?: string
  platformAccess?: Record<string, boolean>
  primaryAuthMethod?: string
  linkedProviders?: Record<string, unknown>
  createdAt?: string
  lastLogin?: string
}

export interface DeveloperAccount {
  id: string
  walletAddress: string
  email: string
  emailVerified: boolean
  name: string
  company?: string
  website?: string
  tier: 'free' | 'starter' | 'pro' | 'enterprise'
  status: 'active' | 'suspended' | 'pending_verification'
  metadata?: {
    avatar?: string
    bio?: string
    github?: string
    twitter?: string
  }
  createdAt: string
  lastLoginAt?: string
}

interface AuthState {
  // Passport SSO state
  user: PassportUser | null
  isAuthenticated: boolean
  isLoading: boolean

  // Developer account state
  developer: DeveloperAccount | null
  hasDeveloperAccount: boolean
  isDeveloperLoading: boolean

  // Passport actions
  login: (user: PassportUser) => void
  logout: () => void
  setLoading: (loading: boolean) => void

  // Developer actions
  setDeveloper: (developer: DeveloperAccount | null) => void
  setDeveloperLoading: (loading: boolean) => void
  clearAll: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  // Initial Passport state
  user: null,
  isAuthenticated: false,
  isLoading: true,

  // Initial Developer state
  developer: null,
  hasDeveloperAccount: false,
  isDeveloperLoading: true,

  // Passport actions
  login: (user) => set({ user, isAuthenticated: true, isLoading: false }),
  logout: () =>
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      developer: null,
      hasDeveloperAccount: false,
      isDeveloperLoading: false,
    }),
  setLoading: (isLoading) => set({ isLoading }),

  // Developer actions
  setDeveloper: (developer) =>
    set({
      developer,
      hasDeveloperAccount: developer !== null,
      isDeveloperLoading: false,
    }),
  setDeveloperLoading: (isDeveloperLoading) => set({ isDeveloperLoading }),
  clearAll: () =>
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      developer: null,
      hasDeveloperAccount: false,
      isDeveloperLoading: false,
    }),
}))
