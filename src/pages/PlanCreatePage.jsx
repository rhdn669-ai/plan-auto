import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import { createPlan } from '../services/planService.js'
import { generateAllSections } from '../services/aiService.js'
import '../styles/editor.css'

const FIELDS = [
  { key: 'businessName', label: '사업명', placeholder: '예) 스마트팜 자동 급수 서비스', required: true },
  { key: 'industry', label: '업종/분야', placeholder: '예) 애그테크 / SaaS' },
  { key: 'product', label: '핵심 제품·서비스', placeholder: '무엇을 판매/제공하나요?', multiline: true, required: true },
  { key: 'targetCustomer', label: '타겟 고객', placeholder: '누구의 어떤 문제를 해결하나요?', multiline: true },
  { key: 'advantage', label: '차별점·강점', placeholder: '경쟁 대비 왜 우리인가요?', multiline: true },
  { key: 'market', label: '시장 규모·환경', placeholder: '시장 크기, 성장성, 트렌드' },
  { key: 'revenueGoal', label: '매출 목표', placeholder: '예) 1년차 5억, 3년차 50억' },
  { key: 'team', label: '팀 구성', placeholder: '핵심 구성원과 역할' },
  { key: 'memo', label: '기타 참고사항', placeholder: '꼭 반영하고 싶은 포인트가 있다면', multiline: true },
]

export default function PlanCreatePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [input, setInput] = useState({})
  const [status, setStatus] = useState({ running: false, message: '' })
  const [error, setError] = useState('')

  function setField(key, val) { setInput((p) => ({ ...p, [key]: val })) }

  async function handleGenerate(e) {
    e.preventDefault()
    setError('')
    if (!input.businessName?.trim()) return setError('사업명을 입력해 주세요.')
    if (!input.product?.trim()) return setError('핵심 제품·서비스를 입력해 주세요.')

    setStatus({ running: true, message: '준비 중...' })
    try {
      const sections = await generateAllSections(input, ({ index, total, current }) => {
        setStatus({ running: true, message: `(${index}/${total}) ${current}` })
      })
      const id = await createPlan(user.uid, {
        title: input.businessName.trim(),
        input,
        sections,
      })
      navigate(`/plans/${id}`, { replace: true })
    } catch (err) {
      setError(err.message || '생성 중 오류가 발생했습니다.')
      setStatus({ running: false, message: '' })
    }
  }

  return (
    <div className="editor-page">
      <div className="editor-head">
        <span className="pill">새 계획서</span>
        <h1>몇 가지 질문에 답해 주세요</h1>
        <p>입력이 구체적일수록 AI가 더 좋은 계획서를 만듭니다.</p>
      </div>

      {error && <div className="editor-error">{error}</div>}

      <form className="editor-form" onSubmit={handleGenerate}>
        <div className="field-grid">
          {FIELDS.map((f) => (
            <label key={f.key} className={`field ${f.multiline ? 'field--wide' : ''}`}>
              <span>
                {f.label}
                {f.required && <em className="field__req">*</em>}
              </span>
              {f.multiline ? (
                <textarea
                  rows={3}
                  value={input[f.key] || ''}
                  onChange={(e) => setField(f.key, e.target.value)}
                  placeholder={f.placeholder}
                />
              ) : (
                <input
                  type="text"
                  value={input[f.key] || ''}
                  onChange={(e) => setField(f.key, e.target.value)}
                  placeholder={f.placeholder}
                />
              )}
            </label>
          ))}
        </div>

        <div className="editor-actions">
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/dashboard')} disabled={status.running}>
            취소
          </button>
          <button type="submit" className="btn editor-generate" disabled={status.running}>
            {status.running ? `생성 중... ${status.message}` : 'AI로 사업계획서 생성'}
          </button>
        </div>
      </form>
    </div>
  )
}
