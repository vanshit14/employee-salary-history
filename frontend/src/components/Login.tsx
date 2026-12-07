import { useState } from 'react'
import { AlertCircle, Building2, Loader2, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/auth-context'
import { getGoogleOAuthUrl } from '../services/auth'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  )
}

export function Login() {
  const { sessionMessage, clearSessionMessage } = useAuth()
  const [redirecting, setRedirecting] = useState(false)

  const handleGoogleSignIn = () => {
    clearSessionMessage()
    setRedirecting(true)
    window.location.assign(getGoogleOAuthUrl())
  }

  return (
    <div className="login-page">
      <div className="login-shell">
        <aside className="login-aside">
          <div className="brand-badge">
            <Building2 size={20} aria-hidden="true" />
            <span>Academic ERP</span>
          </div>
          <h1>Employee Payroll &amp; Salary Portal</h1>
          <p className="login-aside-copy">
            Access your current compensation breakdown, review monthly salary
            disbursement history, and download official PDF salary slips anytime.
          </p>
          <ul className="login-highlights">
            <li>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>Backend OAuth 2.0 authentication with Google SSO</span>
            </li>
            <li>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>Complete month-by-month disbursement history</span>
            </li>
            <li>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>Instant PDF salary slip generation and download</span>
            </li>
          </ul>
        </aside>

        <section className="login-card" aria-labelledby="login-heading">
          <div className="login-card-header">
            <div className="login-heading-row">
              <h2 id="login-heading">Employee Sign In</h2>
            </div>
            <p>
              Sign in with your registered organization Google account to view
              your salary history.
            </p>
          </div>

          {sessionMessage && (
            <div className="alert alert-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{sessionMessage}</span>
            </div>
          )}

          <div className="oauth-actions">
            <button
              type="button"
              className="btn btn-google btn-full"
              onClick={handleGoogleSignIn}
              disabled={redirecting}
            >
              {redirecting ? (
                <>
                  <Loader2 size={18} className="spin" aria-hidden="true" />
                  <span>Redirecting to Google...</span>
                </>
              ) : (
                <>
                  <GoogleIcon />
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            <p className="oauth-note">
              You will be redirected to our backend OAuth 2.0 endpoint to verify
              your Google identity and issue a session token.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
