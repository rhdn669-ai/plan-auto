# 플랜오토 (Plan Auto)

AI 기반 사업계획서 자동 생성 플랫폼.

## 기술 스택
- React 19 + Vite 8
- React Router 7
- Firebase Auth + Firestore
- Cloudflare Workers + Workers Assets (SPA 배포 + AI 프록시)
- Anthropic Claude API (서버 프록시)

## 로컬 개발

```bash
npm install
cp .env.example .env
# .env 에 Firebase 설정값 채우기
npm run dev
```

AI 생성 기능을 로컬에서 테스트하려면 `.dev.vars` 에 `ANTHROPIC_API_KEY=...` 를 넣고
`wrangler dev --local` 로 실행.

## 배포 (Cloudflare Workers)

```bash
# 1) API 키 시크릿 등록
wrangler secret put ANTHROPIC_API_KEY

# 2) 빌드 + 배포
npm run build
npm run deploy
```

`plan-auto.com` 도메인은 Cloudflare 대시보드에서 Workers Routes 연결.

## 프로젝트 구조

```
src/
 ├ pages/          # 라우트 페이지 (Login / Signup / Dashboard / PlanCreate / PlanEditor)
 ├ components/     # AppShell 등 공통 레이아웃
 ├ contexts/       # AuthContext (Firebase)
 ├ services/       # planService (Firestore) / aiService (Worker 호출)
 ├ config/         # firebase.js (env 기반 초기화)
 └ styles/         # global / auth / shell / dashboard / editor
worker/
 └ index.js        # /api/generate 프록시
```
