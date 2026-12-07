import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  ApiError,
  UNAUTHORIZED_EVENT,
  getStoredToken,
  getTokenExpiryMs,
} from '../services/api'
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
    const expireSession = () => {
      clearSession()
      setToken(null)
      setUser(null)
      setSessionMessage('Your session expired. Please sign in with Google again.')
    }

    window.addEventListener(UNAUTHORIZED_EVENT, expireSession)
    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, expireSession)
    }
  }, [])

  useEffect(() => {
    if (!token) {
      return
    }

    let cancelled = false
    const expiryMs = getTokenExpiryMs(token)
    if (expiryMs === null || expiryMs <= Date.now()) {
      clearSession()
      setToken(null)
      setUser(null)
      setSessionMessage('Your session expired. Please sign in with Google again.')
      return
    }

    const remainingMs = expiryMs - Date.now()
    const timer =
      remainingMs <= 2_147_483_647
        ? window.setTimeout(() => {
            if (!cancelled) {
              clearSession()
              setToken(null)
              setUser(null)
              setSessionMessage('Your session expired. Please sign in with Google again.')
            }
          }, remainingMs)
        : undefined

    void fetchEmployeeProfile(token)
      .then((profile) => {
        if (!cancelled) {
          persistSession(token, profile)
          setUser(profile)
        }
      })
      .catch((err: unknown) => {
        if (
          !cancelled &&
          err instanceof ApiError &&
          (err.status === 401 || err.status === 403)
        ) {
          clearSession()
          setToken(null)
          setUser(null)
          setSessionMessage('Your session expired. Please sign in with Google again.')
        }
      })

    return () => {
      cancelled = true
      if (timer !== undefined) {
        window.clearTimeout(timer)
      }
    }
  }, [token])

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
