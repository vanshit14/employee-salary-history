import type { ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Building2, LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/auth-context'

interface TopBarProps {
  subtitle: string
  actions?: ReactNode
}

/** Shared header. Shows the role badge and, for ADMIN only, the Admin Panel link. */
export function TopBar({ subtitle, actions }: TopBarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const isAdmin = user?.role === 'ADMIN'

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-brand">
          <div className="brand-icon">
            <Building2 size={20} aria-hidden="true" />
          </div>
          <div>
            <span className="brand-title">Academic ERP</span>
            <span className="brand-subtitle">{subtitle}</span>
          </div>
        </div>

        <div className="topbar-right">
          {isAdmin && (
            <nav className="topbar-nav" aria-label="Main">
              <button
                type="button"
                className={`btn btn-sm ${pathname === '/' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => void navigate('/')}
              >
                <LayoutDashboard size={16} aria-hidden="true" />
                <span className="hide-mobile">My Salary</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm ${pathname === '/admin' ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => void navigate('/admin')}
              >
                <ShieldCheck size={16} aria-hidden="true" />
                <span className="hide-mobile">Admin Panel</span>
              </button>
            </nav>
          )}

          {user && (
            <div className="employee-chip">
              <div className="employee-avatar" aria-hidden="true">
                {user.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="employee-chip-text">
                <strong>
                  {user.name}{' '}
                  <span className={`role-pill role-${user.role.toLowerCase()}`}>
                    {user.role === 'ADMIN' ? 'Admin' : 'User'}
                  </span>
                </strong>
                <span>
                  {user.employeeCode} · {user.email}
                </span>
              </div>
            </div>
          )}

          {actions}

          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={logout}
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  )
}
