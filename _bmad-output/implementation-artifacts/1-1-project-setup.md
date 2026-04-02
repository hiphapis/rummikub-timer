# Story 1.1: 프로젝트 초기화 및 DB 기반 구축

Status: ready-for-dev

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

- [ ] Task 1: 프로젝트 초기화 (AC: #1)
  - [ ] `npx create-next-app@latest 루미큐브-타이머 --typescript --tailwind --app --eslint --src-dir` 실행
  - [ ] `npx shadcn@latest init` 실행 (기본 설정 사용)
  - [ ] `npm install zustand prisma @prisma/client` 실행
  - [ ] `npx prisma init --datasource-provider sqlite` 실행

- [ ] Task 2: 환경 설정 파일 (AC: #1)
  - [ ] `.env.local` 생성: `DATABASE_URL="file:./prisma/dev.db"`
  - [ ] `.env.example` 생성: `DATABASE_URL="file:./prisma/dev.db"`
  - [ ] `.gitignore`에 `prisma/dev.db` 추가 확인

- [ ] Task 3: Prisma 스키마 설정 (AC: #2)
  - [ ] `prisma/schema.prisma`에 Player, Game 모델 작성
  - [ ] `npx prisma migrate dev --name init` 실행
  - [ ] `prisma/dev.db` 생성 확인

- [ ] Task 4: 시드 데이터 스크립트 (AC: #3)
  - [ ] `prisma/seed.ts` 작성 (5명 플레이어)
  - [ ] `package.json`에 prisma.seed 설정 추가
  - [ ] `npm install -D ts-node` 또는 tsx 설치
  - [ ] `npx prisma db seed` 실행 및 확인

- [ ] Task 5: 공유 타입 및 Prisma 클라이언트 싱글톤 (AC: #1)
  - [ ] `src/lib/prisma.ts` 작성 (싱글톤 패턴)
  - [ ] `src/types/index.ts` 작성 (Player, Game, StatsEntry 타입)

- [ ] Task 6: GET /api/players Route Handler (AC: #4)
  - [ ] `src/app/api/players/route.ts` 작성
  - [ ] 5명 플레이어 반환 확인

- [ ] Task 7: 기본 레이아웃 및 홈 페이지 뼈대 (AC: #5)
  - [ ] `src/app/layout.tsx` — iPad viewport 메타 설정
  - [ ] `src/app/page.tsx` — 빈 홈 페이지 (다음 스토리에서 채움)
  - [ ] `src/app/game/page.tsx` — 빈 게임 페이지 (다음 스토리에서 채움)
  - [ ] `public/sounds/` 폴더 생성 (tick.mp3, timeout.mp3 placeholder)

- [ ] Task 8: 나머지 API route 빈 파일 생성 (구조 확립)
  - [ ] `src/app/api/games/route.ts` — GET/POST stub
  - [ ] `src/app/api/stats/route.ts` — GET stub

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

(구현 에이전트가 채워넣을 것)

### Debug Log References

### Completion Notes List

### File List
