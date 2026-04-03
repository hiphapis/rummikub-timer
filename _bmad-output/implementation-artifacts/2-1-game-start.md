# Story 2.1: 게임 시작 및 Zustand 게임 상태 초기화

Status: review

## Story

As a user,
I want to press "게임 시작" to begin the game with selected players in a random turn order,
So that the game starts immediately with a fair randomized sequence.

## Acceptance Criteria

1. **Given** 2~4 players are selected **When** I press "게임 시작" **Then** the app navigates to `/game`
2. **Given** the `/game` page loads **When** game initializes **Then** Zustand store contains: `status='running'`, `currentTurnIndex=0`, `turnStartedAt=Date.now()`, shuffled `turnOrder`
3. **Given** I navigate to `/game` without selecting players **When** page loads **Then** I am redirected back to `/`

## Tasks / Subtasks

- [x] Task 1: startGame 액션 구현 (AC: #1, #2)
  - [x] `shuffle()` 헬퍼 함수
  - [x] `startGame()`: turnOrder 셔플, status='running', turnStartedAt=Date.now()

- [x] Task 2: 게임 페이지 가드 (AC: #3)
  - [x] selectedPlayerIds 없으면 router.replace('/')

## Dev Agent Record

### Agent Model Used
claude-sonnet-4-6 (2026-04-03)

### Completion Notes List
- startGame()은 gameStore.ts에 구현 (Story 1.2와 함께)
- 게임 페이지 redirect 로직: useEffect + router.replace('/')

### File List
- src/store/gameStore.ts (startGame 액션)
- src/app/game/page.tsx

## Change Log
- 2026-04-03: Story 2.1 구현 완료
