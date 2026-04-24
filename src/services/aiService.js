// Cloudflare Workers 프록시 엔드포인트를 통해 Claude API 호출.
// 로컬 개발 시에는 /api 경로를 wrangler dev 에 연결하거나 vite proxy로 우회.

const SECTION_SPECS = [
  { key: 'summary', title: '사업 요약', hint: '한 페이지 요약(1~2문단). 핵심 가치제안, 시장 기회, 팀의 강점.' },
  { key: 'overview', title: '사업 개요', hint: '사업 배경, 비전/미션, 사업의 목적과 목표.' },
  { key: 'market', title: '시장 분석', hint: '시장 규모(TAM/SAM/SOM), 성장성, 주요 고객 세그먼트, 경쟁 구도.' },
  { key: 'product', title: '제품 및 서비스', hint: '핵심 제품/서비스 설명, 기술적 차별점, 지적재산권.' },
  { key: 'marketing', title: '마케팅 및 영업 전략', hint: '타겟 고객 획득 전략, 가격 전략, 유통 채널, 파트너십.' },
  { key: 'operation', title: '운영 계획', hint: '조직 구조, 인력 계획, 주요 마일스톤, 공급망.' },
  { key: 'financial', title: '재무 계획', hint: '3개년 매출/비용 추정, 손익분기점, 자금 사용 계획.' },
  { key: 'risk', title: '리스크 및 대응', hint: '주요 위험 요소 3~5가지와 대응 방안.' },
]

export const SECTION_KEYS = SECTION_SPECS.map((s) => s.key)
export const SECTION_TITLES = Object.fromEntries(SECTION_SPECS.map((s) => [s.key, s.title]))

function buildPrompt(input, section) {
  const i = input || {}
  return `당신은 한국의 창업·사업계획서 전문 컨설턴트입니다.
아래 입력 정보를 바탕으로 사업계획서의 "${section.title}" 섹션을 작성하세요.

[입력 정보]
- 사업명: ${i.businessName || '(미입력)'}
- 업종/분야: ${i.industry || '(미입력)'}
- 핵심 제품/서비스: ${i.product || '(미입력)'}
- 타겟 고객: ${i.targetCustomer || '(미입력)'}
- 차별점·강점: ${i.advantage || '(미입력)'}
- 시장 규모/환경: ${i.market || '(미입력)'}
- 매출 목표: ${i.revenueGoal || '(미입력)'}
- 팀 구성: ${i.team || '(미입력)'}
- 기타 메모: ${i.memo || '(없음)'}

[작성 지침]
${section.hint}

반드시 한국어로 작성하고, 마크다운을 사용하지 말고 일반 단락/짧은 소제목 텍스트로 작성하세요.
과장된 수식어는 피하고, 구체적인 수치·근거를 최대한 활용하세요.
분량은 공백 포함 600~900자 사이로 맞추세요.`
}

async function callWorker(prompt) {
  const res = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`AI 응답 오류: ${res.status} ${text}`)
  }
  const data = await res.json()
  return (data.text || '').trim()
}

export async function generateAllSections(input, onProgress) {
  const out = {}
  for (let idx = 0; idx < SECTION_SPECS.length; idx++) {
    const section = SECTION_SPECS[idx]
    onProgress && onProgress({ index: idx, total: SECTION_SPECS.length, current: section.title })
    const prompt = buildPrompt(input, section)
    try {
      out[section.key] = await callWorker(prompt)
    } catch (err) {
      out[section.key] = `(생성 실패: ${err.message})`
    }
  }
  onProgress && onProgress({ index: SECTION_SPECS.length, total: SECTION_SPECS.length, current: '완료' })
  return out
}

export async function regenerateSection(input, key) {
  const section = SECTION_SPECS.find((s) => s.key === key)
  if (!section) throw new Error('알 수 없는 섹션')
  return callWorker(buildPrompt(input, section))
}

export { SECTION_SPECS }
