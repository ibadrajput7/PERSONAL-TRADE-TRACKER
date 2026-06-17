'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import {
  authApi,
  setAccessToken,
  getAccessToken,
  clearAuthData,
  ApiError,
} from './api-client'

export interface User {
  id: number
  name: string
  email: string
  is_active: boolean
  is_verified: boolean
  created_at?: string
  updated_at?: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  error: string | null
  signup: (name: string, email: string, password: string) => Promise<void>
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  clearError: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

/**
 * Auth Provider component
 * Manages authentication state and provides auth methods
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Check if user is already authenticated on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = getAccessToken()
        if (token) {
          const response = await authApi.getCurrentUser()
          if (response.success && response.data) {
            setUser(response.data)
          } else {
            clearAuthData()
          }
        }
      } catch (err) {
        clearAuthData()
      } finally {
        setIsLoading(false)
      }
    }

    initAuth()
  }, [])

  const signup = async (name: string, email: string, password: string) => {
    setError(null)
    setIsLoading(true)

    try {
      const response = await authApi.signup({ name, email, password })

      if (!response.success) {
        throw new Error(response.error || 'Signup failed')
      }
      router.push('/auth/login?registered=true')
    } catch (err) {
      const errorMessage = err instanceof ApiError ? err.message : 'Signup failed'
      setError(errorMessage)
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    setError(null)
    setIsLoading(true)

    try {
      const response = await authApi.login(email, password)

      if (!response.success) {
        throw new Error(response.error || 'Login failed')
      }

      if (response.data?.access_token) {
        setAccessToken(response.data.access_token)

        // Fetch user details
        const userResponse = await authApi.getCurrentUser()
        if (userResponse.success && userResponse.data) {
          setUser(userResponse.data)
          router.push('/sessions')
        } else {
          throw new Error('Failed to fetch user details')
        }
      } else {
        throw new Error('No access token received')
      }
    } catch (err) {
      const errorMessage = err instanceof ApiError ? err.message : 'Login failed'
      setError(errorMessage)
      clearAuthData()
      throw err
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    setError(null)
    setIsLoading(true)

    try {
      await authApi.logout()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Logout failed'
      setError(errorMessage)
    }
    
    // Always clear auth data and redirect
    clearAuthData()
    setUser(null)
    setIsLoading(false)
    router.push('/auth/login')
  }

  const clearError = () => setError(null)

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    error,
    signup,
    login,
    logout,
    clearError,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/**
 * Hook to use auth context
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
