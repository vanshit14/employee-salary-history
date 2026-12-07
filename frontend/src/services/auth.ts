import type { AuthUser } from '../types/auth'
import {
  ApiError,
  TOKEN_STORAGE_KEY,
  USER_STORAGE_KEY,
  buildApiUrl,
  extractErrorMessage,
  getStoredToken,
} from './api'

const BACKEND_URL =
  (import.meta.env.VITE_BACKEND_URL as string | undefined) ??
  'http://localhost:8080'

export function getGoogleOAuthUrl(): string {
  const normalizedBackend = BACKEND_URL.replace(/\/+$/, '')
  return `${normalizedBackend}/oauth2/authorization/google`
}

export async function fetchEmployeeProfile(token: string): Promise<AuthUser> {
  let response: Response
  try {
    response = await fetch(buildApiUrl('/api/auth/me'), {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  } catch {
    throw new ApiError(
      0,
      'Unable to reach the authentication server. Verify that the backend is running on port 8080.',
    )
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new ApiError(
        response.status,
        'OAuth token verification failed. Please sign in with Google again.',
      )
    }
    const message = await extractErrorMessage(
      response,
      `Unable to load employee profile (HTTP ${response.status}).`,
    )
    throw new ApiError(response.status, message)
  }

  return (await response.json()) as AuthUser
}

export function persistSession(token: string, user: AuthUser): void {
  sessionStorage.setItem(TOKEN_STORAGE_KEY, token)
  sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}

export function getStoredUser(): AuthUser | null {
  if (!getStoredToken()) {
    return null
  }
  const raw = sessionStorage.getItem(USER_STORAGE_KEY)
  if (!raw) {
    return null
  }
  try {
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

export function clearSession(): void {
  sessionStorage.removeItem(TOKEN_STORAGE_KEY)
  sessionStorage.removeItem(USER_STORAGE_KEY)
  localStorage.removeItem(TOKEN_STORAGE_KEY)
  localStorage.removeItem(USER_STORAGE_KEY)
}
