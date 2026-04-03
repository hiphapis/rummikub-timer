# Story 2.3: 다음 턴 버튼으로 턴 전환

Status: review

## Story

As a user,
I want to press a large "다음 턴" button to advance to the next player,
So that turns transition quickly and smoothly.

## Acceptance Criteria

1. **Given** game is running **When** viewing `/game` **Then** "다음 턴" is the largest, most prominent element
2. **Given** I press "다음 턴" **When** tapped **Then** undoSnapshot saved, currentTurnIndex advances, turnStartedAt=Date.now(), timer resets to 60s
3. **Given** current player is last in turn order **When** advancing **Then** currentTurnIndex wraps to 0

## Tasks / Subtasks

- [x] Task 1: nextTurn 액션 구현 (AC: #2, #3)
  - [x] undoSnapshot 저장
  - [x] (index+1) % turnOrder.length 순환
  - [x] turnStartedAt = Date.now()

- [x] Task 2: TurnControls 컴포넌트 (AC: #1)
  - [x] "다음 턴" 버튼: min-h-[96px], text-4xl, 초록색 배경

## Dev Agent Record

### Agent Model Used
claude-sonnet-4-6 (2026-04-03)

### File List
- src/store/gameStore.ts (nextTurn 액션)
- src/components/game/TurnControls.tsx

## Change Log
- 2026-04-03: Story 2.3 구현 완료
