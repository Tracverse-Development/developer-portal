import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect } from 'react'
import { useAuthStore, type DeveloperAccount } from '../stores/auth-store'
import { devApi, type ApiError } from '../lib/api'

interface CheckWalletResponse {
  success: boolean
  registered: boolean
  status?: string
}

interface DeveloperResponse {
  success: boolean
  developer: DeveloperAccount
}

interface RegisterData {
  walletAddress: string
  email: string
  name: string
  company?: string
  website?: string
}

/**
 * Developer Account Hook
 *
 * Manages the developer-specific account that's separate from Passport SSO.
 * After Passport authentication, this hook checks if the user has a developer
 * account and provides functions to register or login.
 */
export function useDeveloperAccount() {
  const { user, isAuthenticated, developer, setDeveloper, setDeveloperLoading, hasDeveloperAccount } =
    useAuthStore()
  const queryClient = useQueryClient()
  const walletAddress = user?.walletAddress

  // Check if wallet is registered as a developer
  const {
    data: registrationStatus,
    isLoading: isCheckingRegistration,
    refetch: recheckRegistration,
  } = useQuery({
    queryKey: ['developer', 'check', walletAddress],
    queryFn: async () => {
      if (!walletAddress) return { registered: false }
      const response = await devApi<CheckWalletResponse>(`/check/${walletAddress}`)
      return response
    },
    enabled: isAuthenticated && !!walletAddress,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  // Fetch developer profile if registered
  const {
    data: profileData,
    isLoading: isLoadingProfile,
    error: profileError,
  } = useQuery({
    queryKey: ['developer', 'profile'],
    queryFn: async () => {
      const response = await devApi<DeveloperResponse>('/me')
      return response.developer
    },
    enabled: isAuthenticated && registrationStatus?.registered === true,
    staleTime: 10 * 60 * 1000, // 10 minutes
  })

  // Update store when profile is fetched
  useEffect(() => {
    if (profileData) {
      setDeveloper(profileData)
    } else if (registrationStatus?.registered === false) {
      setDeveloper(null)
    }
  }, [profileData, registrationStatus, setDeveloper])

  // Update loading state
  useEffect(() => {
    const isLoading = isCheckingRegistration || isLoadingProfile
    setDeveloperLoading(isLoading)
  }, [isCheckingRegistration, isLoadingProfile, setDeveloperLoading])

  // Register new developer account
  const registerMutation = useMutation({
    mutationFn: async (data: RegisterData) => {
      const response = await devApi<DeveloperResponse>('/register', {
        method: 'POST',
        body: JSON.stringify(data),
      })
      return response.developer
    },
    onSuccess: (developer) => {
      setDeveloper(developer)
      queryClient.invalidateQueries({ queryKey: ['developer'] })
    },
  })

  // Login to existing developer account
  const loginMutation = useMutation({
    mutationFn: async () => {
      if (!walletAddress) throw new Error('No wallet address')
      const response = await devApi<DeveloperResponse>('/login', {
        method: 'POST',
        body: JSON.stringify({ walletAddress }),
      })
      return response.developer
    },
    onSuccess: (developer) => {
      setDeveloper(developer)
      queryClient.invalidateQueries({ queryKey: ['developer'] })
    },
  })

  // Update developer profile
  const updateProfileMutation = useMutation({
    mutationFn: async (data: Partial<DeveloperAccount>) => {
      const response = await devApi<DeveloperResponse>('/me', {
        method: 'PUT',
        body: JSON.stringify(data),
      })
      return response.developer
    },
    onSuccess: (developer) => {
      setDeveloper(developer)
      queryClient.invalidateQueries({ queryKey: ['developer', 'profile'] })
    },
  })

  // Register function
  const register = useCallback(
    async (data: Omit<RegisterData, 'walletAddress'>) => {
      if (!walletAddress) throw new Error('No wallet connected')
      return registerMutation.mutateAsync({ ...data, walletAddress })
    },
    [walletAddress, registerMutation]
  )

  // Login function
  const login = useCallback(() => {
    return loginMutation.mutateAsync()
  }, [loginMutation])

  // Update profile function
  const updateProfile = useCallback(
    (data: Partial<DeveloperAccount>) => {
      return updateProfileMutation.mutateAsync(data)
    },
    [updateProfileMutation]
  )

  return {
    // State
    developer,
    hasDeveloperAccount,
    isRegistered: registrationStatus?.registered ?? false,
    isLoading: isCheckingRegistration || isLoadingProfile,
    error: profileError as ApiError | null,

    // Registration status
    registrationStatus: registrationStatus?.status,

    // Actions
    register,
    login,
    updateProfile,
    recheckRegistration,

    // Mutation states
    isRegistering: registerMutation.isPending,
    isLoggingIn: loginMutation.isPending,
    isUpdating: updateProfileMutation.isPending,
    registerError: registerMutation.error as ApiError | null,
    loginError: loginMutation.error as ApiError | null,
    updateError: updateProfileMutation.error as ApiError | null,
  }
}

export default useDeveloperAccount
