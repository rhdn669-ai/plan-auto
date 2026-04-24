// Cloudflare Worker — Claude API 프록시 + 정적 자산 서빙
// 프런트엔드는 /api/generate 로만 호출, 그 외는 SPA assets로 fallthrough.

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-sonnet-4-6'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    if (url.pathname === '/api/generate') {
      return handleGenerate(request, env)
    }
    if (url.pathname === '/api/health') {
      return json({ ok: true, model: MODEL })
    }

    // 모든 정적 자산 + SPA fallback
    return env.ASSETS.fetch(request)
  },
}

async function handleGenerate(request, env) {
  if (request.method !== 'POST') {
    return json({ error: 'POST only' }, 405)
  }
  if (!env.ANTHROPIC_API_KEY) {
    return json({ error: 'ANTHROPIC_API_KEY 미설정' }, 500)
  }

  let body
  try { body = await request.json() } catch { return json({ error: 'invalid json' }, 400) }
  const prompt = (body?.prompt || '').toString()
  if (!prompt) return json({ error: 'prompt 누락' }, 400)

  try {
    const res = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1400,
        messages: [{ role: 'user', content: prompt }],
      }),
    })
    if (!res.ok) {
      const t = await res.text()
      return json({ error: 'upstream', status: res.status, detail: t.slice(0, 500) }, 502)
    }
    const data = await res.json()
    const text = (data?.content || []).map((c) => c.text || '').join('\n').trim()
    return json({ text })
  } catch (err) {
    return json({ error: err.message || 'unknown' }, 500)
  }
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}
