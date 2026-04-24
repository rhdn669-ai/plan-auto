import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import '../styles/shell.css'

export default function AppShell() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const version = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : ''

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="shell">
      <header className="shell__bar">
        <div className="shell__brand">
          <span className="shell__logo" aria-hidden>
            <svg viewBox="0 0 32 32" width="22" height="22">
              <defs>
                <linearGradient id="lg3" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#8b5cff" />
                  <stop offset="1" stopColor="#22d3b0" />
                </linearGradient>
              </defs>
              <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#lg3)" />
              <path d="M10 22V10h5.2a4.4 4.4 0 0 1 0 8.8H12.4" stroke="#0b0e1a" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="21" cy="22" r="1.8" fill="#0b0e1a" />
            </svg>
          </span>
          <strong>플랜오토</strong>
          {version && <span className="shell__ver">v{version}</span>}
        </div>
        <nav className="shell__nav">
          <NavLink to="/dashboard" end>대시보드</NavLink>
          <NavLink to="/plans/new">새 계획서</NavLink>
        </nav>
        <div className="shell__user">
          <span className="shell__email" title={user?.email}>
            {user?.displayName || user?.email}
          </span>
          <button type="button" className="btn btn--ghost" onClick={handleLogout}>로그아웃</button>
        </div>
      </header>
      <main className="shell__main">
        <Outlet />
      </main>
    </div>
  )
}
