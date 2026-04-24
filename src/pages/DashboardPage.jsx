import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import { deletePlan, listPlansByUser } from '../services/planService.js'
import '../styles/dashboard.css'

export default function DashboardPage() {
  const { user } = useAuth()
  const [plans, setPlans] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    let alive = true
    ;(async () => {
      try {
        const rows = await listPlansByUser(user.uid)
        if (alive) setPlans(rows)
      } catch (err) {
        if (alive) setError(err.message || '목록을 불러오지 못했습니다.')
      }
    })()
    return () => { alive = false }
  }, [user])

  async function handleDelete(id) {
    if (!confirm('이 계획서를 삭제할까요? 되돌릴 수 없습니다.')) return
    await deletePlan(id)
    setPlans((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <div className="dash">
      <section className="dash__head">
        <div>
          <span className="pill">대시보드</span>
          <h1>안녕하세요, {user?.displayName || '사장님'}님</h1>
          <p>지금까지 만든 사업계획서를 한눈에 확인하세요.</p>
        </div>
        <Link to="/plans/new" className="btn dash__new">+ 새 계획서 만들기</Link>
      </section>

      {error && <div className="dash__error">{error}</div>}

      {plans === null && <div className="dash__skeleton">불러오는 중...</div>}

      {plans && plans.length === 0 && (
        <div className="dash__empty">
          <div className="empty__art" aria-hidden>📝</div>
          <h3>첫 사업계획서를 만들어 볼까요?</h3>
          <p>몇 가지 질문에 답하면 AI가 8개 섹션을 자동으로 작성합니다.</p>
          <Link to="/plans/new" className="btn">지금 시작하기</Link>
        </div>
      )}

      {plans && plans.length > 0 && (
        <ul className="plan-grid">
          {plans.map((p) => (
            <li key={p.id} className="plan-card">
              <Link to={`/plans/${p.id}`} className="plan-card__body">
                <span className="plan-card__tag">{p.input?.industry || '미지정'}</span>
                <h3>{p.title || '제목 없음'}</h3>
                <p className="plan-card__preview">
                  {(p.sections?.summary || '아직 요약이 작성되지 않았습니다.').slice(0, 120)}
                </p>
              </Link>
              <div className="plan-card__foot">
                <span>{formatDate(p.updatedAt)}</span>
                <button type="button" className="plan-card__del" onClick={() => handleDelete(p.id)}>삭제</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function formatDate(ts) {
  if (!ts) return ''
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' })
}
