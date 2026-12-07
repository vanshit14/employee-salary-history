import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/auth-context'
import { ApiError } from '../services/api'

function getOAuthErrorMessage(
  errorCode: string,
  email: string | null,
  rawMessage: string | null,
): string {
  if (errorCode === 'employee_not_found') {
    return email
      ? `No employee record found for ${email}. Please sign in with your registered organization Google email.`
      : 'No employee record matches your Google account email.'
  }
  if (errorCode === 'missing_email') {
    return 'Google did not provide an email address for your account.'
  }
  if (rawMessage && rawMessage.trim().length > 0) {
    return `OAuth authentication failed: ${rawMessage}`
  }
  return 'Google OAuth authentication failed or was cancelled. Please try again.'
}

export function OAuthCallback() {
  const navigate = useNavigate()
  const { completeOAuthLogin, setSessionMessage } = useAuth()

  useEffect(() => {
    let cancelled = false

    async function processCallback() {
      const searchParams = new URLSearchParams(window.location.search)
      const hashRaw = window.location.hash.startsWith('#')
        ? window.location.hash.slice(1)
        : window.location.hash
      const hashParams = new URLSearchParams(hashRaw)

      const errorCode = searchParams.get('error') ?? hashParams.get('error')
      if (errorCode) {
        const message = getOAuthErrorMessage(
          errorCode,
          searchParams.get('email'),
          searchParams.get('message'),
        )
        if (!cancelled) {
          setSessionMessage(message)
          void navigate('/login', { replace: true })
        }
        return
      }

      const token = hashParams.get('token') ?? searchParams.get('token')
      if (!token) {
        if (!cancelled) {
          setSessionMessage('Missing authentication token from OAuth callback.')
          void navigate('/login', { replace: true })
        }
        return
      }

      try {
        await completeOAuthLogin(token)
        if (!cancelled) {
          void navigate('/', { replace: true })
        }
      } catch (err) {
        if (!cancelled) {
          setSessionMessage(
            err instanceof ApiError
              ? err.message
              : 'Unable to complete Google sign-in.',
          )
          void navigate('/login', { replace: true })
        }
      }
    }

    void processCallback()

    return () => {
      cancelled = true
    }
  }, [completeOAuthLogin, navigate, setSessionMessage])

  return (
    <div className="oauth-callback-page">
      <div className="oauth-callback-card">
        <Loader2 size={30} className="spin" aria-hidden="true" />
        <h2>Completing Sign In...</h2>
        <p>Verifying your OAuth session with the Academic ERP server.</p>
      </div>
    </div>
  )
}
