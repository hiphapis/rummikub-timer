# Story 1.1: 프로젝트 초기화 및 DB 기반 구축

Status: review

## Story

As a developer,
I want to set up the Next.js project with TypeScript, Tailwind, Prisma, and SQLite, and seed the 5 family players,
So that the app runs locally and the database is ready for all game features.

## Acceptance Criteria

1. **Given** an empty project directory **When** I run `npm run dev` **Then** the Next.js app starts on localhost:3000 without errors
2. **Given** the Prisma schema is configured **When** I run `npx prisma migrate dev` **Then** the SQLite database is created with Player and Game tables matching the architecture schema
3. **Given** the seed script is configured **When** I run `npx prisma db seed` **Then** 5 players are inserted: 김요한, 조승희, 백선미, 조혜진, 조율
4. **Given** the seed data exists **When** I call `GET /api/players` **Then** the endpoint returns a JSON array of all 5 players with `id` and `name` fields
5. **Given** the app is running on a Mac **When** an iPad on the same LAN accesses `http://[local-ip]:3000` **Then** the home page loads correctly in iPad Safari

## Tasks / Subtasks

- [x] Task 1: 프로젝트 초기화 (AC: #1)
  - [x] `npx create-next-app@latest 루미큐브-타이머 --typescript --tailwind --app --eslint --src-dir` 실행
  - [x] `npx shadcn@latest init` 실행 (기본 설정 사용)
  - [x] `npm install zustand prisma @prisma/client` 실행
  - [x] `npx prisma init --datasource-provider sqlite` 실행

- [x] Task 2: 환경 설정 파일 (AC: #1)
  - [x] `.env.local` 생성: `DATABASE_URL="file:./prisma/dev.db"`
  - [x] `.env.example` 생성: `DATABASE_URL="file:./prisma/dev.db"`
  - [x] `.gitignore`에 `prisma/dev.db` 추가 확인

- [x] Task 3: Prisma 스키마 설정 (AC: #2)
  - [x] `prisma/schema.prisma`에 Player, Game 모델 작성
  - [x] `npx prisma migrate dev --name init` 실행
  - [x] `prisma/dev.db` 생성 확인

- [x] Task 4: 시드 데이터 스크립트 (AC: #3)
  - [x] `prisma/seed.ts` 작성 (5명 플레이어)
  - [x] `package.json`에 prisma.seed 설정 추가
  - [x] `npm install -D tsx` 설치
  - [x] `npx prisma db seed` 실행 및 확인

- [x] Task 5: 공유 타입 및 Prisma 클라이언트 싱글톤 (AC: #1)
  - [x] `src/lib/prisma.ts` 작성 (싱글톤 패턴)
  - [x] `src/types/index.ts` 작성 (Player, Game, StatsEntry 타입)

- [x] Task 6: GET /api/players Route Handler (AC: #4)
  - [x] `src/app/api/players/route.ts` 작성
  - [x] 5명 플레이어 반환 확인

- [x] Task 7: 기본 레이아웃 및 홈 페이지 뼈대 (AC: #5)
  - [x] `src/app/layout.tsx` — iPad viewport 메타 설정
  - [x] `src/app/page.tsx` — 빈 홈 페이지 (다음 스토리에서 채움)
  - [x] `src/app/game/page.tsx` — 빈 게임 페이지 (다음 스토리에서 채움)
  - [x] `public/sounds/` 폴더 생성 (tick.mp3, timeout.mp3 placeholder)

- [x] Task 8: 나머지 API route 빈 파일 생성 (구조 확립)
  - [x] `src/app/api/games/route.ts` — GET/POST stub
  - [x] `src/app/api/stats/route.ts` — GET stub

## Dev Notes

### 초기화 명령어 (순서대로 실행)

```bash
# 1. Next.js 프로젝트 생성
npx create-next-app@latest 루미큐브-타이머 \
  --typescript \
  --tailwind \
  --app \
  --eslint \
  --src-dir

cd 루미큐브-타이머

# 2. shadcn/ui 초기화
npx shadcn@latest init

# 3. 핵심 패키지
npm install zustand prisma @prisma/client

# 4. Prisma 초기화
npx prisma init --datasource-provider sqlite
```

### Prisma 스키마 (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Player {
  id    Int    @id @default(autoincrement())
  name  String
  games Game[] @relation("WinnerGames")
}

model Game {
  id           Int      @id @default(autoincrement())
  playerIds    String   // JSON string: "[1,2,3,4]"
  turnOrderIds String   // JSON string: "[3,1,4,2]"
  winnerId     Int
  winner       Player   @relation("WinnerGames", fields: [winnerId], references: [id])
  turnDuration Int      // 초 단위 (기본 60)
  playedAt     DateTime @default(now())
}
```

### 시드 스크립트 (`prisma/seed.ts`)

```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const players = ['김요한', '조승희', '백선미', '조혜진', '조율']
  for (const name of players) {
    await prisma.player.upsert({
      where: { id: players.indexOf(name) + 1 },
      update: {},
      create: { name },
    })
  }
  console.log('Seeded 5 players')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

### `package.json` prisma seed 설정 추가

```json
"prisma": {
  "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
}
```

또는 `tsx`를 사용하는 경우:

```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

`tsx` 권장 (더 간단): `npm install -D tsx`

### Prisma 클라이언트 싱글톤 (`src/lib/prisma.ts`)

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['query'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

### 공유 타입 (`src/types/index.ts`)

```typescript
export type Player = {
  id: number
  name: string
}

export type Game = {
  id: number
  playerIds: string      // JSON string
  turnOrderIds: string   // JSON string
  winnerId: number
  turnDuration: number
  playedAt: string       // ISO 날짜 문자열
}

export type StatsEntry = {
  playerId: number
  name: string
  wins: number
  participations: number
  winRate: number
}
```

### GET /api/players Route Handler (`src/app/api/players/route.ts`)

```typescript
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const players = await prisma.player.findMany({
      orderBy: { id: 'asc' },
    })
    return NextResponse.json(players)
  } catch (e) {
    return NextResponse.json({ error: '플레이어 조회 실패' }, { status: 500 })
  }
}
```

### layout.tsx — iPad viewport 설정 (`src/app/layout.tsx`)

```typescript
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '루미큐브 타이머',
  description: '가족용 루미큐브 타이머 & 전적 대시보드',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // iPad 가로 모드 회전 대응
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
```

### .env.local

```
DATABASE_URL="file:./prisma/dev.db"
```

### .gitignore 추가 확인

```
prisma/dev.db
prisma/dev.db-journal
.env.local
```

### Project Structure Notes

이 스토리에서 생성할 최종 파일 구조:

```
루미큐브-타이머/
├── .env.local
├── .env.example
├── package.json              ← prisma.seed 설정 포함
├── prisma/
│   ├── schema.prisma         ← Player + Game 모델
│   ├── seed.ts               ← 5명 시드
│   ├── dev.db                ← gitignore
│   └── migrations/
│       └── 20260402_init/
└── src/
    ├── app/
    │   ├── globals.css
    │   ├── layout.tsx        ← iPad viewport
    │   ├── page.tsx          ← 빈 홈 (Story 1.2에서 구현)
    │   ├── game/
    │   │   └── page.tsx      ← 빈 게임 (Story 2.1에서 구현)
    │   └── api/
    │       ├── players/
    │       │   └── route.ts  ← GET 구현
    │       ├── games/
    │       │   └── route.ts  ← stub (Story 3.3에서 구현)
    │       └── stats/
    │           └── route.ts  ← stub (Story 4.1에서 구현)
    ├── lib/
    │   ├── prisma.ts         ← 싱글톤
    │   └── utils.ts          ← shadcn cn() (자동 생성됨)
    └── types/
        └── index.ts          ← Player, Game, StatsEntry
```

### 중요 주의사항

- `playerIds`, `turnOrderIds`는 Prisma에서 `String` 타입 — JSON.stringify/parse는 API 레이어에서 처리
- `prisma/dev.db`는 반드시 `.gitignore`에 포함
- `src/lib/prisma.ts` 싱글톤 패턴 사용 — Next.js 개발 모드의 HMR로 인한 다중 인스턴스 방지
- `public/sounds/` 폴더 생성 필요 (빈 폴더 or placeholder) — Story 2.2에서 실제 파일 추가
- `page.tsx`, `game/page.tsx`는 이번 스토리에서 빈 shell만 생성 (다음 스토리에서 UI 구현)
- API stub에서 `return NextResponse.json([])` 같이 빈 응답으로 두면 충분

### References

- [Source: architecture.md#Starter Template Evaluation] — 초기화 명령어
- [Source: architecture.md#Data Architecture] — Prisma 스키마
- [Source: architecture.md#Project Structure & Boundaries] — 디렉토리 구조
- [Source: architecture.md#Implementation Patterns] — API 응답 패턴 (wrapper 없이 직접 반환)
- [Source: epics.md#Story 1.1] — Acceptance Criteria

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6 (2026-04-02)

### Debug Log References

- Prisma 7.6.0 사용으로 인해 스키마의 `url = env("DATABASE_URL")` 방식이 더 이상 지원되지 않음
  → `prisma.config.ts` 기반 설정 + `@prisma/adapter-better-sqlite3` 어댑터 패턴으로 전환
- `create-next-app` 한글 디렉토리명 제한: `/tmp/lumi-timer`에서 생성 후 프로젝트 루트로 복사
- Prisma 7 생성 클라이언트는 `src/generated/prisma/client` 경로에서 임포트
- `PrismaBetterSqlite3`는 Database 인스턴스가 아닌 `{ url: string }` 설정 객체를 받음
- `prisma.config.ts`의 `migrations.seed` 필드에 seed 커맨드 설정 (package.json `prisma.seed` 병행)

### Completion Notes List

- Next.js 16.2.2 + TypeScript + Tailwind CSS v4 + shadcn/ui 초기화 완료
- Prisma 7.6.0 + better-sqlite3 어댑터 기반 SQLite 설정 완료
- 마이그레이션: `20260402111534_init` (Player, Game 테이블 생성)
- 시드 실행 완료: 김요한, 조승희, 백선미, 조혜진, 조율 (5명)
- `GET /api/players` 실행 확인: 5명 JSON 배열 반환
- 홈페이지 `lang="ko"`, iPad viewport meta 태그 설정
- `src/lib/prisma.ts` 싱글톤 (HMR 중복 인스턴스 방지)
- `src/types/index.ts` 공유 타입 정의 (Player, Game, StatsEntry)
- API stub: `/api/games`, `/api/stats` 빈 응답 핸들러
- `public/sounds/` 폴더 생성 (.gitkeep)
- 빌드 성공 (`npm run build`)

### File List

- package.json
- package-lock.json
- next.config.ts
- tsconfig.json
- eslint.config.mjs
- postcss.config.mjs
- tailwind (via postcss)
- components.json
- prisma.config.ts
- prisma/schema.prisma
- prisma/seed.ts
- prisma/migrations/20260402111534_init/migration.sql
- .env
- .env.local
- .env.example
- .gitignore
- src/generated/prisma/ (자동 생성)
- src/lib/prisma.ts
- src/lib/utils.ts (shadcn 자동 생성)
- src/types/index.ts
- src/app/layout.tsx
- src/app/page.tsx
- src/app/globals.css
- src/app/game/page.tsx
- src/app/api/players/route.ts
- src/app/api/games/route.ts
- src/app/api/stats/route.ts
- src/components/ui/button.tsx (shadcn 자동 생성)
- public/sounds/.gitkeep

## Change Log

- 2026-04-02: Story 1.1 구현 완료
  - Next.js 16.2.2 프로젝트 초기화 (TypeScript, Tailwind CSS v4, shadcn/ui)
  - Prisma 7.6.0 + better-sqlite3 어댑터 설정 및 SQLite DB 마이그레이션
  - 5명 플레이어 시드 데이터 삽입
  - GET /api/players 엔드포인트 구현 및 동작 확인
  - 기본 레이아웃, 빈 페이지 뼈대 및 API stub 생성
  - 참고: Prisma 7에서 schema url 방식 → prisma.config.ts + driver adapter 패턴으로 적응
