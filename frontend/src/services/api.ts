const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''
export const IS_MOCK_API = import.meta.env.VITE_MOCK_API === 'true'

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

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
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
  const headers = new Headers(init.headers)

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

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

  if (response.status === 401 || response.status === 403) {
    window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
    throw new ApiError(
      response.status,
      'Your session has expired or is unauthorized. Please sign in again.',
    )
  }

  return response
}
