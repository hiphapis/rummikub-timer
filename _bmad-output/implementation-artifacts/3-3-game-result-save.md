# Story 3.3: 게임 결과 저장 및 홈으로 이동

Status: review

## Story

As a user,
I want to save the game result to the database and return to the home screen,
So that the winner is permanently recorded.

## Acceptance Criteria

1. **Given** winner selected **When** I press "저장" **Then** POST /api/games with playerIds/turnOrderIds/winnerId/turnDuration/playedAt
2. **Given** save succeeds **When** response received **Then** Zustand state reset to idle, navigate to `/`
3. **Given** save fails **When** error received **Then** error message shown, game state preserved for retry

## Tasks / Subtasks

- [x] Task 1: useGamePersist 훅 구현 (AC: #1~#3)
  - [x] fetch POST /api/games
  - [x] 성공: resetGame() + router.push('/')
  - [x] 실패: error 상태 유지

- [x] Task 2: POST /api/games Route Handler (AC: #1)
  - [x] Zod 스키마 검증
  - [x] prisma.game.create()
  - [x] 에러 처리

- [x] Task 3: resetGame 액션 구현 (AC: #2)
  - [x] 전체 게임 상태를 idle로 초기화

## Dev Agent Record

### Agent Model Used
claude-sonnet-4-6 (2026-04-03)

### File List
- src/hooks/useGamePersist.ts
- src/app/api/games/route.ts (POST 구현)
- src/store/gameStore.ts (resetGame 액션)

## Change Log
- 2026-04-03: Story 3.3 구현 완료
