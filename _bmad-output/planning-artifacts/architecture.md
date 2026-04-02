---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
lastStep: 8
status: 'complete'
completedAt: '2026-04-01'
inputDocuments:
  - _bmad-output/planning-artifacts/prd.md
workflowType: 'architecture'
project_name: '루미큐브-타이머'
user_name: 'Johankim'
date: '2026-04-01'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**기능 요구사항:**
22개 FR, 6개 영역 — 플레이어 선택(FR-001~004), 게임 시작(FR-005~007), 게임 진행(FR-008~014), Undo(FR-015), 승자 저장(FR-016~018), 대시보드(FR-019~022)

**비기능 요구사항:**
- 성능: 턴 전환 즉시 반응, Undo 즉시 복원, 타이머 체감 정확도
- 사용성: iPad Safari 가로 모드 우선, 큰 터치 타겟 (44×44pt 이상)
- 저장: 게임 결과 영구 저장 필수, localStorage 클라이언트 상태 유지

**규모 & 복잡도:**
- 주요 도메인: Full-stack web app (Next.js + 외부 DB)
- 복잡도 수준: 낮음 (단일 디바이스, 인증 없음, 소량 데이터)
- 예상 아키텍처 컴포넌트: ~8개

### Technical Constraints & Dependencies

- 인증 없음 — 즉시 사용
- 고정 5명 플레이어 — 시드 데이터
- iPad Safari (iOS 16+) — AudioContext unlock, Screen Wake Lock 지원 환경
- 브라우저 타이머 스로틀링 — `setInterval` 단독 사용 불가, `Date.now()` 보정 필수
- 화면 꺼짐 후 타이머 지속 — Page Visibility API + 절대 시간 기반 계산 필수

### Cross-Cutting Concerns Identified

1. **게임 상태 관리** — `status: running | expired | ended` + `turnStartedAt` 타임스탬프로 일관된 타이머 상태 표현
2. **타이머 생명주기** — `useGameTimer` 훅으로 캡슐화, Page Visibility API + Screen Wake Lock API 통합
3. **오디오 권한** — iOS Safari 첫 터치 시 AudioContext unlock
4. **Undo 스냅샷 분리** — 게임 상태 스토어와 Undo 스냅샷을 명확히 분리
5. **클라이언트↔서버 동기화** — 게임 저장 실패 시 에러 처리

## Starter Template Evaluation

### Primary Technology Domain

가족용 내부 Full-stack web app — iPad Safari 전용, 로컬/홈 서버 실행

### Starter Options Considered

| 옵션 | 평가 |
|---|---|
| `create-next-app` + Prisma + SQLite | ✅ 최적 — 무료, 외부 서비스 없음, 충분한 기능 |
| T3 Stack | ❌ 과다 — tRPC, NextAuth 불필요 |
| Supabase / Firebase | ❌ 유료 서비스, 가족 앱에 불필요 |

### Selected Starter: create-next-app + Prisma + SQLite

**선택 이유:**
- 완전 무료, 외부 서비스 없음
- SQLite: 파일 하나로 모든 게임 기록 저장, 백업도 파일 복사로 끝
- Prisma: 타입 안전한 DB 접근 + 마이그레이션 지원

**초기화 명령어:**

```bash
# 1. Next.js 프로젝트 생성
npx create-next-app@latest 루미큐브-타이머 \
  --typescript \
  --tailwind \
  --app \
  --eslint \
  --src-dir

# 2. shadcn/ui 초기화
npx shadcn@latest init

# 3. 필수 패키지
npm install zustand prisma @prisma/client
npx prisma init --datasource-provider sqlite
```

**스타터가 결정해주는 아키텍처 항목:**

- **언어:** TypeScript
- **스타일링:** Tailwind CSS + shadcn/ui
- **라우팅:** Next.js App Router (`src/app/`)
- **DB:** SQLite 파일 (`prisma/dev.db`)
- **ORM:** Prisma (타입 안전, 마이그레이션 포함)
- **상태 관리:** Zustand
- **실행 방식:** `next start` (로컬/홈 서버, 서버리스 아님)

> **참고:** 프로젝트 초기화 및 Prisma 스키마 설정은 첫 번째 구현 스토리가 됩니다.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- 라우팅 구조: 2-page (홈+대시보드 통합, 게임 페이지)
- DB 스키마: Prisma + SQLite, JSON String 필드 전략
- 타이머 구현: `Date.now()` 절대 시간 기반 + Page Visibility API

**Important Decisions (Shape Architecture):**
- 게임 상태 머신: `status` 필드 + `turnStartedAt` 타임스탬프
- Undo 스냅샷 분리 패턴
- 컴포넌트 구조: feature-based 디렉토리 분리

**Deferred Decisions (Post-MVP):**
- Screen Wake Lock API (iOS 16.4+ 선택적 적용, fallback 불필요)
- 오프라인 PWA 지원 (가족 내부 LAN 환경으로 불필요)

---

### Data Architecture

**Prisma 스키마 설계:**

```prisma
model Player {
  id     Int    @id @default(autoincrement())
  name   String
  games  Game[] @relation("WinnerGames")
}

model Game {
  id           Int      @id @default(autoincrement())
  playerIds    String   // JSON: "[1,2,3,4,5]"
  turnOrderIds String   // JSON: "[3,1,5,2,4]"
  winnerId     Int
  winner       Player   @relation("WinnerGames", fields: [winnerId], references: [id])
  turnDuration Int      // 초 단위 (60)
  playedAt     DateTime @default(now())
}
```

**결정 사항:**
- `playerIds` / `turnOrderIds`: JSON String으로 저장 — 가족 앱 규모에서 별도 조인 테이블 불필요
- `turnDuration`: 게임별 저장 — 향후 시간 변경 시 기록 보존
- `winnerId`: FK로 Player 참조 — 승자 통계 집계에 활용
- 시드 데이터: `prisma/seed.ts`로 5명 플레이어 초기 삽입

**마이그레이션 전략:** `prisma migrate dev` (개발) → `prisma migrate deploy` (운영)

---

### Authentication & Security

**인증 없음** — 가족 내부 전용, LAN 접근만 허용

**보안 결정:**
- 인증/인가 불필요
- API Route Handler는 내부 LAN 환경에서만 노출
- 입력 유효성 검사: Zod로 API 요청 파라미터 검증

---

### API & Communication Patterns

**Next.js Route Handlers (4개):**

| 엔드포인트 | 메서드 | 기능 |
|---|---|---|
| `/api/players` | GET | 전체 플레이어 목록 반환 |
| `/api/games` | GET | 게임 기록 목록 (페이지네이션 없음) |
| `/api/games` | POST | 게임 결과 저장 |
| `/api/stats` | GET | 승수/승률 집계 반환 |

**에러 처리:** HTTP 상태 코드 + `{ error: string }` JSON 응답
**직렬화:** `Date` → ISO 문자열, JSON 필드 → 파싱 후 반환

---

### Frontend Architecture

**라우팅 구조 (2페이지):**

```
/          — 홈 + 대시보드 통합
             - 플레이어 선택 (게임 시작 전)
             - 최근 게임 기록 & 승수 통계
/game      — 게임 진행
             - 현재 턴 플레이어 + 타이머
             - Undo 버튼
             - 턴 완료 버튼
             - 게임 종료 시 승자 선택 모달 (별도 라우트 없음)
```

**컴포넌트 구조 (feature-based):**

```
src/
  app/
    page.tsx          — 홈 페이지
    game/
      page.tsx        — 게임 페이지
    api/
      players/route.ts
      games/route.ts
      stats/route.ts
  components/
    home/
      PlayerSelector.tsx
      DashboardStats.tsx
      GameHistory.tsx
    game/
      TimerDisplay.tsx
      PlayerTurnCard.tsx
      TurnControls.tsx
      WinnerModal.tsx
    ui/               — shadcn/ui 컴포넌트
  hooks/
    useGameTimer.ts   — 타이머 로직 (Date.now + Page Visibility)
    useAudio.ts       — 효과음 (AudioContext unlock 포함)
    useGamePersist.ts — 게임 결과 서버 저장
  store/
    gameStore.ts      — Zustand 게임 상태
  lib/
    prisma.ts         — Prisma 클라이언트 싱글톤
```

**Zustand 게임 상태 구조:**

```typescript
interface GameState {
  // 게임 설정
  selectedPlayerIds: number[]
  turnOrder: number[]
  turnDuration: number          // 초 (기본 60)

  // 진행 상태
  status: 'idle' | 'running' | 'expired' | 'ended'
  currentTurnIndex: number
  turnStartedAt: number | null  // Date.now() 타임스탬프

  // Undo (게임 상태와 명확히 분리)
  undoSnapshot: {
    currentTurnIndex: number
    turnStartedAt: number | null
    status: GameState['status']
  } | null
}
```

**타이머 구현 전략:**

```typescript
// useGameTimer.ts 핵심 로직
const elapsed = Date.now() - turnStartedAt   // 절대 시간 기반
const remaining = turnDuration * 1000 - elapsed

// Page Visibility API: 화면 꺼짐 → 복귀 시 즉시 재계산
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') recalculate()
})

// setInterval은 UI 업데이트용 (1초)만, 시간 계산은 Date.now()로
```

---

### Infrastructure & Deployment

**실행 환경:**
- `next start` — 홈 서버 또는 로컬 맥 실행
- iPad는 LAN IP(예: `192.168.x.x:3000`)로 브라우저 접속
- 별도 CI/CD, 컨테이너, 클라우드 불필요

**데이터 백업:** `prisma/dev.db` 파일 복사로 충분

---

### Decision Impact Analysis

**구현 순서:**
1. 프로젝트 초기화 + Prisma 스키마 + 시드 데이터
2. API Route Handlers 구현
3. Zustand 게임 상태 스토어
4. `useGameTimer` 훅 (타이머 핵심 로직)
5. 홈 페이지 (플레이어 선택 + 대시보드)
6. 게임 페이지 (타이머 UI + 턴 컨트롤 + Undo + 승자 모달)
7. `useAudio` 훅 (효과음)

**Cross-Component Dependencies:**
- `useGameTimer` ← `gameStore.status`, `gameStore.turnStartedAt`
- `WinnerModal` ← `gameStore.status === 'ended'`
- `useGamePersist` → `/api/games` POST
- `DashboardStats` ← `/api/stats` GET

## Implementation Patterns & Consistency Rules

### Naming Patterns

**DB 컬럼 (Prisma camelCase 유지):**
- ✅ `winnerId`, `playedAt`, `turnDuration`, `playerIds`
- ❌ `winner_id`, `played_at`

**API 엔드포인트 (복수형 명사):**
- ✅ `/api/players`, `/api/games`, `/api/stats`
- ❌ `/api/player`, `/api/getGames`

**컴포넌트 파일 (PascalCase):**
- ✅ `TimerDisplay.tsx`, `WinnerModal.tsx`, `PlayerSelector.tsx`
- ❌ `timer-display.tsx`, `winnerModal.tsx`

**훅 파일 (`use` prefix + camelCase):**
- ✅ `useGameTimer.ts`, `useAudio.ts`, `useGamePersist.ts`
- ❌ `GameTimer.ts`, `audioHook.ts`

**Zustand 액션 (동사+명사):**
- ✅ `startTurn()`, `endGame()`, `undoTurn()`, `selectPlayers()`
- ❌ `turn()`, `gameEnd()`, `doUndo()`

---

### Format Patterns

**API 응답 형식 (wrapper 없음, 직접 데이터 반환):**

```typescript
// 성공
GET /api/players  → Player[]
GET /api/stats    → { playerId: number; wins: number; winRate: number }[]
POST /api/games   → Game  // 생성된 게임 객체

// 에러
→ Response.json({ error: "메시지" }, { status: 400 | 404 | 500 })
```

**날짜/시간:**
- DB → API: ISO 문자열 (`"2026-04-01T12:00:00.000Z"`)
- 타이머 내부: `Date.now()` 숫자 (ms)

**JSON 필드 (camelCase):**
- ✅ `{ playerId, winRate, turnDuration }`
- ❌ `{ player_id, win_rate }`

---

### State Management Patterns

**Zustand 업데이트 (immer 없이 불변 업데이트):**

```typescript
// ✅ 올바른 패턴
set((state) => ({ ...state, status: 'running', turnStartedAt: Date.now() }))

// ❌ 잘못된 패턴
set((state) => { state.status = 'running' })  // 직접 변이 금지
```

**Undo 스냅샷 — 저장/복원 패턴:**

```typescript
// 턴 시작 전 스냅샷 저장
undoSnapshot: { currentTurnIndex, turnStartedAt, status }

// Undo 실행: 스냅샷에서 복원, 스냅샷 제거
set((state) => ({ ...state.undoSnapshot, undoSnapshot: null }))
```

---

### Error Handling Patterns

**Route Handler:**
```typescript
try {
  // ...
  return Response.json(data)
} catch (e) {
  return Response.json({ error: '저장 실패' }, { status: 500 })
}
```

**클라이언트 (`useGamePersist`):**
- 저장 실패 시 → toast/alert로 사용자 알림 (게임 상태는 유지)
- 재시도 로직 불필요 (단순 가족 앱)

---

### Enforcement Guidelines

**모든 AI 에이전트가 반드시 따라야 할 규칙:**
1. API 응답에 wrapper 객체(`{ data: ..., success: ... }`) 사용 금지 — 직접 반환
2. Zustand 상태 직접 변이(mutation) 금지 — 스프레드 연산자로 불변 업데이트
3. `undoSnapshot`은 반드시 게임 상태와 별도 필드로 유지 — 게임 상태 객체 중첩 금지
4. 타이머 남은 시간은 항상 `Date.now() - turnStartedAt`으로 계산 — `setInterval` 카운터 누적 금지
5. 컴포넌트는 반드시 `src/components/{home|game|ui}/` 아래 feature 디렉토리에 위치

## Project Structure & Boundaries

### Complete Project Directory Structure

```
루미큐브-타이머/
├── package.json
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── .env.local                    ← DATABASE_URL=file:./prisma/dev.db
├── .env.example
├── .gitignore
├── prisma/
│   ├── schema.prisma             ← Player, Game 모델 정의
│   ├── seed.ts                   ← 5명 플레이어 초기 삽입
│   └── dev.db                    ← SQLite 파일 (.gitignore에 포함)
├── public/
│   └── sounds/
│       ├── tick.mp3              ← 타이머 틱 효과음
│       └── timeout.mp3           ← 시간 초과 알림음
└── src/
    ├── app/
    │   ├── globals.css
    │   ├── layout.tsx            ← 루트 레이아웃 (iPad viewport, 가로 모드)
    │   ├── page.tsx              ← 홈 페이지 (플레이어 선택 + 대시보드)
    │   ├── game/
    │   │   └── page.tsx          ← 게임 진행 페이지
    │   └── api/
    │       ├── players/
    │       │   └── route.ts      ← GET /api/players
    │       ├── games/
    │       │   └── route.ts      ← GET /api/games, POST /api/games
    │       └── stats/
    │           └── route.ts      ← GET /api/stats
    ├── components/
    │   ├── home/
    │   │   ├── PlayerSelector.tsx   ← FR-001~004: 플레이어 선택 UI
    │   │   ├── DashboardStats.tsx   ← FR-019~021: 승수/승률 표시
    │   │   └── GameHistory.tsx      ← FR-022: 최근 게임 기록
    │   ├── game/
    │   │   ├── TimerDisplay.tsx     ← FR-008~010: 타이머 시각화
    │   │   ├── PlayerTurnCard.tsx   ← FR-011: 현재 턴 플레이어 표시
    │   │   ├── TurnControls.tsx     ← FR-012~014: 턴 완료/게임 종료 버튼
    │   │   ├── UndoButton.tsx       ← FR-015: Undo 버튼
    │   │   └── WinnerModal.tsx      ← FR-016~018: 승자 선택 & 저장 모달
    │   └── ui/                      ← shadcn/ui 자동 생성 컴포넌트
    ├── hooks/
    │   ├── useGameTimer.ts          ← 타이머 핵심 로직 (Date.now + Page Visibility API)
    │   ├── useAudio.ts              ← AudioContext + iOS Safari 첫 터치 unlock
    │   └── useGamePersist.ts        ← POST /api/games 게임 결과 저장
    ├── store/
    │   └── gameStore.ts             ← Zustand: 전체 게임 상태 + undoSnapshot
    ├── lib/
    │   ├── prisma.ts                ← Prisma 클라이언트 싱글톤
    │   └── utils.ts                 ← shadcn/ui cn() 유틸리티
    └── types/
        └── index.ts                 ← 공유 타입: Player, Game, StatsEntry
```

---

### Architectural Boundaries

**API Boundaries:**

| 경계 | 위치 | 접근 방향 |
|---|---|---|
| 클라이언트 → API | `src/app/api/*/route.ts` | fetch() 호출 |
| API → DB | `src/lib/prisma.ts` | Prisma ORM |
| 상태 → UI | `src/store/gameStore.ts` | Zustand hook |

**Component Boundaries:**

- `components/home/*` — 홈 페이지에서만 사용, 게임 페이지 접근 불가
- `components/game/*` — 게임 페이지에서만 사용, 홈 페이지 접근 불가
- `components/ui/*` — 어디서든 사용 가능 (shadcn/ui 공통 컴포넌트)

**Data Flow:**

```
iPad Browser
  └─ /         → app/page.tsx
                  ├─ PlayerSelector  ← GET /api/players
                  ├─ DashboardStats  ← GET /api/stats
                  └─ GameHistory     ← GET /api/games

  └─ /game     → app/game/page.tsx
                  ├─ gameStore (Zustand)
                  ├─ useGameTimer → Date.now() + Page Visibility
                  ├─ useAudio    → AudioContext
                  └─ WinnerModal → useGamePersist → POST /api/games
```

---

### Requirements to Structure Mapping

| FR 그룹 | 컴포넌트 | API | 스토어/훅 |
|---|---|---|---|
| FR-001~004 플레이어 선택 | `PlayerSelector.tsx` | `GET /api/players` | `gameStore.selectedPlayerIds` |
| FR-005~007 게임 시작 | `app/page.tsx` → `app/game/page.tsx` | — | `gameStore.startGame()` |
| FR-008~010 타이머 | `TimerDisplay.tsx` | — | `useGameTimer` |
| FR-011 현재 플레이어 | `PlayerTurnCard.tsx` | — | `gameStore.currentTurnIndex` |
| FR-012~014 턴 제어 | `TurnControls.tsx` | — | `gameStore.nextTurn()` |
| FR-015 Undo | `UndoButton.tsx` | — | `gameStore.undoSnapshot` |
| FR-016~018 승자 저장 | `WinnerModal.tsx` | `POST /api/games` | `useGamePersist` |
| FR-019~022 대시보드 | `DashboardStats.tsx`, `GameHistory.tsx` | `GET /api/stats`, `GET /api/games` | — |

---

### Development Workflow

**개발 실행:**
```bash
npm run dev          # Next.js 개발 서버 (localhost:3000)
npx prisma studio    # DB 브라우저 (선택)
```

**운영 실행 (홈 서버/맥):**
```bash
npm run build
npm start            # 0.0.0.0:3000 → iPad에서 LAN IP로 접속
```

**시드 데이터:**
```bash
npx prisma db seed   # 5명 플레이어 초기 삽입
```

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:**
- Next.js 15 App Router + Prisma + SQLite — 완전 호환, 실사용 검증된 조합
- Zustand + React 19 — 호환 문제 없음
- shadcn/ui + Tailwind CSS — 동일 생태계, 충돌 없음
- `Date.now()` 기반 타이머 + Page Visibility API — 브라우저 표준, iPad Safari iOS 16+ 지원 확인

**Pattern Consistency:**
- API 응답 (직접 반환) ↔ 클라이언트 fetch 패턴 일치
- Zustand 불변 업데이트 ↔ React 렌더링 최적화 방향 일치
- feature-based 컴포넌트 구조 ↔ 2-page 라우팅 구조 일치

**Structure Alignment:** 모든 컴포넌트가 feature 디렉토리에 1:1 매핑, 경계 명확

---

### Requirements Coverage Validation ✅

**FR 커버리지 (22개 전체):**

| FR 그룹 | 커버 여부 | 비고 |
|---|---|---|
| FR-001~004 플레이어 선택 | ✅ | `PlayerSelector` + `GET /api/players` |
| FR-005~007 게임 시작 | ✅ | `gameStore.startGame()` + 라우팅 |
| FR-008~014 게임 진행 | ✅ | `useGameTimer` + `TimerDisplay` + `TurnControls` |
| FR-015 Undo | ✅ | `undoSnapshot` 분리 패턴 |
| FR-016~018 승자 저장 | ✅ | `WinnerModal` + `POST /api/games` |
| FR-019~022 대시보드 | ✅ | `DashboardStats` + `GameHistory` + `/api/stats` |

**NFR 커버리지:**
- 성능 (즉시 반응): `Date.now()` 절대 계산 — 드리프트 없음 ✅
- 사용성 (iPad 가로 모드): `layout.tsx` viewport 설정 + 44pt 터치 타겟 설계 ✅
- 저장 (영구 보존): SQLite + Prisma 마이그레이션 ✅
- 화면 꺼짐 타이머: Page Visibility API 통합 ✅

---

### Gap Analysis Results

**Critical Gaps:** 없음

**Important Gaps (구현 시 주의):**
- `next.config.ts`에 `output: 'standalone'` 옵션 — 홈 서버 배포 시 고려 (선택)
- `prisma/seed.ts` 5명 플레이어 이름 — 첫 번째 구현 스토리에서 확정

**Nice-to-Have (Post-MVP):**
- Screen Wake Lock API — iOS 16.4+에서 선택적 적용

---

### Architecture Completeness Checklist

- [x] 요구사항 분석 (22개 FR, NFR, 기술 제약)
- [x] 스타터 템플릿 선정 (create-next-app + Prisma + SQLite)
- [x] 핵심 아키텍처 결정 (라우팅, DB 스키마, 타이머, 게임 상태)
- [x] 구현 패턴 (네이밍, API 형식, 상태 업데이트, 에러 처리)
- [x] 프로젝트 구조 (완전한 디렉토리 트리 + FR 매핑)

### Architecture Readiness Assessment

**Overall Status: READY FOR IMPLEMENTATION**

**Confidence Level:** High

**Key Strengths:**
- 단순하고 검증된 기술 스택 — 오버엔지니어링 없음
- 타이머 핵심 문제(`setInterval` 드리프트, 화면 꺼짐) 명확히 해결
- 모든 FR이 구체적인 파일/컴포넌트에 1:1 매핑

**Areas for Future Enhancement (Post-MVP):**
- Screen Wake Lock API 적용
- 플레이어 이름 편집 기능
- 게임 기록 필터/정렬

### Implementation Handoff

**첫 번째 구현 우선순위:**
```bash
npx create-next-app@latest 루미큐브-타이머 --typescript --tailwind --app --eslint --src-dir
npx shadcn@latest init
npm install zustand prisma @prisma/client
npx prisma init --datasource-provider sqlite
```

**AI 에이전트 지침:**
- `architecture.md`의 모든 패턴과 결정을 정확히 따를 것
- 컴포넌트 경계 및 feature 디렉토리 구조 준수
- 타이머 구현 시 반드시 `Date.now()` 절대 시간 기반 사용
