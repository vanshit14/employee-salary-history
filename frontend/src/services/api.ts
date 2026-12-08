const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''

export const TOKEN_STORAGE_KEY = 'erp_employee_token'
export const USER_STORAGE_KEY = 'erp_employee_user'
export const UNAUTHORIZED_EVENT = 'erp:unauthorized'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function getTokenExpiryMs(token: string): number | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) {
      return null
    }
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const payload = JSON.parse(atob(padded)) as { exp?: unknown }
    if (typeof payload.exp !== 'number') {
      return null
    }
    return payload.exp * 1000
  } catch {
    return null
  }
}

export function isTokenExpired(token: string): boolean {
  const expiryMs = getTokenExpiryMs(token)
  return expiryMs === null || expiryMs <= Date.now()
}

export function getStoredToken(): string | null {
  const token = sessionStorage.getItem(TOKEN_STORAGE_KEY)
  if (!token) {
    return null
  }
  if (isTokenExpired(token)) {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY)
    sessionStorage.removeItem(USER_STORAGE_KEY)
    return null
  }
  return token
}

export function buildApiUrl(path: string): string {
  const normalizedBase = API_BASE_URL.replace(/\/+$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${normalizedBase}${normalizedPath}`
}

export async function extractErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const contentType = response.headers.get('content-type') ?? ''
    if (contentType.includes('application/json')) {
      const data = (await response.json()) as {
        message?: string
        error?: string
      }
      if (data.message && data.message.trim().length > 0) {
        return data.message
      }
      if (data.error && data.error.trim().length > 0) {
        return data.error
      }
    } else {
      const text = await response.text()
      if (text.trim().length > 0 && text.length < 240) {
        return text.trim()
      }
    }
  } catch {
    // Ignore parsing error and use fallback message
  }
  return fallback
}

export async function authenticatedFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = getStoredToken()
  if (!token) {
    window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
    throw new ApiError(
      401,
      'Your session has expired or is unauthorized. Please sign in again.',
    )
  }

  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  try {
    response = await fetch(buildApiUrl(path), {
      ...init,
      headers,
    })
  } catch {
    throw new ApiError(
      0,
      'Unable to reach the payroll server. Make sure the backend service is running.',
    )
  }

  // 401 = token missing / expired / invalid -> force a new login
  if (response.status === 401) {
    window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
    throw new ApiError(
      401,
      'Your session has expired or is unauthorized. Please sign in again.',
    )
  }

  // 403 = logged in, but the role is not allowed (e.g. USER calling an ADMIN API).
  // The session stays valid; only this action is refused.
  if (response.status === 403) {
    const message = await extractErrorMessage(
      response,
      'You do not have permission to perform this action.',
    )
    throw new ApiError(403, message)
  }

  return response
}

/** Throws ApiError with the server message when the response is not 2xx. */
export async function ensureOk(
  response: Response,
  fallback: string,
): Promise<Response> {
  if (!response.ok) {
    const message = await extractErrorMessage(response, fallback)
    throw new ApiError(response.status, message)
  }
  return response
}
