import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { UNAUTHORIZED_EVENT, getStoredToken } from '../services/api'
import {
  clearSession,
  fetchEmployeeProfile,
  getStoredUser,
  persistSession,
} from '../services/auth'
import type { AuthUser } from '../types/auth'
import { AuthContext } from './auth-context'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(() => getStoredToken())
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser())
  const [sessionMessage, setSessionMessage] = useState<string | null>(null)

  const logout = useCallback(() => {
    clearSession()
    setToken(null)
    setUser(null)
  }, [])

  const clearSessionMessage = useCallback(() => {
    setSessionMessage(null)
  }, [])

  const completeOAuthLogin = useCallback(async (oauthJwt: string) => {
    const profile = await fetchEmployeeProfile(oauthJwt)
    persistSession(oauthJwt, profile)
    setToken(oauthJwt)
    setUser(profile)
    setSessionMessage(null)
  }, [])

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession()
      setToken(null)
      setUser(null)
      setSessionMessage('Your session expired. Please sign in with Google again.')
    }

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        sessionMessage,
        setSessionMessage,
        clearSessionMessage,
        completeOAuthLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
