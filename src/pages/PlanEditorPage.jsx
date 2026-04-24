import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getPlan, updatePlan } from '../services/planService.js'
import { regenerateSection, SECTION_SPECS, SECTION_TITLES } from '../services/aiService.js'
import '../styles/editor.css'

export default function PlanEditorPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [plan, setPlan] = useState(null)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState('')
  const [error, setError] = useState('')
  const [regenerating, setRegenerating] = useState('')

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const p = await getPlan(id)
        if (!p) throw new Error('계획서를 찾을 수 없습니다.')
        if (alive) setPlan(p)
      } catch (err) {
        if (alive) setError(err.message)
      }
    })()
    return () => { alive = false }
  }, [id])

  function setSection(key, val) {
    setPlan((p) => ({ ...p, sections: { ...p.sections, [key]: val } }))
  }

  async function handleSave() {
    if (!plan) return
    setSaving(true)
    try {
      await updatePlan(plan.id, { title: plan.title, sections: plan.sections })
      setSavedAt(new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }))
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleRegenerate(key) {
    if (!plan) return
    setRegenerating(key)
    try {
      const text = await regenerateSection(plan.input, key)
      setSection(key, text)
    } catch (err) {
      setError(err.message)
    } finally {
      setRegenerating('')
    }
  }

  function handlePrint() {
    window.print()
  }

  if (error) return <div className="editor-error">{error}</div>
  if (!plan) return <div className="editor-skeleton">불러오는 중...</div>

  return (
    <div className="editor-page">
      <div className="editor-head editor-head--row">
        <div>
          <span className="pill">편집</span>
          <input
            className="editor-title"
            value={plan.title || ''}
            onChange={(e) => setPlan((p) => ({ ...p, title: e.target.value }))}
            placeholder="계획서 제목"
          />
          <p className="editor-sub">
            {savedAt ? `마지막 저장 ${savedAt}` : '변경사항은 자동 저장되지 않습니다. 저장 버튼을 눌러주세요.'}
          </p>
        </div>
        <div className="editor-head-actions">
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/dashboard')}>← 목록</button>
          <button type="button" className="btn btn--ghost" onClick={handlePrint}>인쇄 / PDF</button>
          <button type="button" className="btn" onClick={handleSave} disabled={saving}>
            {saving ? '저장 중...' : '저장'}
          </button>
        </div>
      </div>

      <article className="doc">
        <header className="doc__header">
          <h1>{plan.title || '제목 없음'}</h1>
          <dl className="doc__meta">
            <div><dt>업종</dt><dd>{plan.input?.industry || '-'}</dd></div>
            <div><dt>타겟</dt><dd>{plan.input?.targetCustomer || '-'}</dd></div>
            <div><dt>매출 목표</dt><dd>{plan.input?.revenueGoal || '-'}</dd></div>
          </dl>
        </header>

        {SECTION_SPECS.map((s) => (
          <section key={s.key} className="doc__section">
            <div className="doc__section-head">
              <h2>{SECTION_TITLES[s.key]}</h2>
              <button
                type="button"
                className="doc__regen"
                onClick={() => handleRegenerate(s.key)}
                disabled={regenerating === s.key}
              >
                {regenerating === s.key ? '재생성 중...' : '↻ 재생성'}
              </button>
            </div>
            <textarea
              value={plan.sections?.[s.key] || ''}
              onChange={(e) => setSection(s.key, e.target.value)}
              placeholder="아직 작성되지 않았습니다."
              rows={8}
            />
          </section>
        ))}
      </article>
    </div>
  )
}
