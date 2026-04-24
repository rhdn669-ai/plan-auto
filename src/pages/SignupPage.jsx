import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import '../styles/auth.css'

export default function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 6) return setError('비밀번호는 6자 이상이어야 합니다.')
    if (password !== password2) return setError('비밀번호가 일치하지 않습니다.')
    setLoading(true)
    try {
      await signup(email.trim(), password, name.trim())
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err?.message || '가입에 실패했습니다.')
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
                  <linearGradient id="lg2" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#8b5cff" />
                    <stop offset="1" stopColor="#22d3b0" />
                  </linearGradient>
                </defs>
                <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#lg2)" />
                <path d="M10 22V10h5.2a4.4 4.4 0 0 1 0 8.8H12.4" stroke="#0b0e1a" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="21" cy="22" r="1.8" fill="#0b0e1a" />
              </svg>
            </span>
            <span className="brand__name">플랜오토</span>
          </div>
          <h1 className="auth-hero__title">
            무료로 시작하세요.<br />
            <span className="auth-hero__accent">첫 계획서는 5분이면 충분합니다.</span>
          </h1>
          <p className="auth-hero__sub">
            이메일만으로 가입하고, AI와 함께 첫 사업계획서를 완성해 보세요.
          </p>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-card">
          <div className="auth-card__head">
            <h2>계정 만들기</h2>
            <p>30초 만에 가입하고 AI 자동생성을 바로 체험하세요.</p>
          </div>
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {error && <div className="auth-alert">{error}</div>}
            <label className="auth-field">
              <span>이름</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="홍길동" required />
            </label>
            <label className="auth-field">
              <span>이메일</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" required />
            </label>
            <label className="auth-field">
              <span>비밀번호</span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="6자 이상" required minLength={6} />
            </label>
            <label className="auth-field">
              <span>비밀번호 확인</span>
              <input type="password" value={password2} onChange={(e) => setPassword2(e.target.value)} placeholder="다시 입력" required minLength={6} />
            </label>
            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? '가입 중...' : '가입하고 시작하기'}
            </button>
          </form>
          <div className="auth-switch">
            이미 계정이 있으신가요? <Link to="/login">로그인</Link>
          </div>
        </div>
      </main>
    </div>
  )
}
