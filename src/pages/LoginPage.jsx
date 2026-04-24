import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import '../styles/auth.css'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email.trim(), password)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(mapAuthError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-hero">
        <div className="auth-hero__glow auth-hero__glow--a" aria-hidden />
        <div className="auth-hero__glow auth-hero__glow--b" aria-hidden />
        <div className="auth-hero__inner">
          <div className="brand">
            <span className="brand__mark" aria-hidden>
              <svg viewBox="0 0 32 32" width="28" height="28">
                <defs>
                  <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#8b5cff" />
                    <stop offset="1" stopColor="#22d3b0" />
                  </linearGradient>
                </defs>
                <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#lg1)" />
                <path d="M10 22V10h5.2a4.4 4.4 0 0 1 0 8.8H12.4" stroke="#0b0e1a" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="21" cy="22" r="1.8" fill="#0b0e1a" />
              </svg>
            </span>
            <span className="brand__name">플랜오토</span>
          </div>

          <h1 className="auth-hero__title">
            몇 가지 질문이면<br />
            <span className="auth-hero__accent">사업계획서가 완성됩니다.</span>
          </h1>
          <p className="auth-hero__sub">
            AI가 시장 분석부터 재무 계획까지 섹션별로 작성하고,
            당신은 검토하고 다듬기만 하세요.
          </p>

          <ul className="auth-hero__features">
            <li>
              <span className="feat__icon">◆</span>
              <div>
                <strong>8개 섹션 자동 생성</strong>
                <span>요약, 시장분석, 재무계획까지 한 번에</span>
              </div>
            </li>
            <li>
              <span className="feat__icon">◆</span>
              <div>
                <strong>실시간 편집과 저장</strong>
                <span>내가 원하는 톤으로 자유롭게 수정</span>
              </div>
            </li>
            <li>
              <span className="feat__icon">◆</span>
              <div>
                <strong>인쇄·PDF 내보내기</strong>
                <span>투자 미팅 바로 전까지 준비 끝</span>
              </div>
            </li>
          </ul>

          <p className="auth-hero__foot">© {new Date().getFullYear()} Plan Auto · 사업계획서를 만드는 가장 빠른 방법</p>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-card">
          <div className="auth-card__head">
            <h2>다시 오신 것을 환영합니다</h2>
            <p>계정에 로그인하고 작성 중인 계획서를 이어서 작업하세요.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {error && <div className="auth-alert">{error}</div>}

            <label className="auth-field">
              <span>이메일</span>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
                autoFocus
              />
            </label>

            <label className="auth-field">
              <span>비밀번호</span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호"
                required
                minLength={6}
              />
            </label>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? '로그인 중...' : '로그인'}
            </button>
          </form>

          <div className="auth-switch">
            아직 계정이 없으신가요? <Link to="/signup">무료로 시작하기</Link>
          </div>
        </div>
      </main>
    </div>
  )
}

function mapAuthError(err) {
  const code = err?.code || ''
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    return '이메일 또는 비밀번호가 올바르지 않습니다.'
  }
  if (code.includes('too-many-requests')) return '너무 많은 시도로 잠시 차단되었습니다. 잠시 후 다시 시도해 주세요.'
  if (code.includes('network')) return '네트워크 연결을 확인해 주세요.'
  return err?.message || '로그인에 실패했습니다.'
}
