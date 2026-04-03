# Story 3.1: Undo 기능

Status: review

## Story

As a user,
I want to press an "Undo" button to revert to the previous turn,
So that I can recover from accidentally pressing "다음 턴".

## Acceptance Criteria

1. **Given** "다음 턴" pressed at least once **When** viewing Undo button **Then** it is active and tappable
2. **Given** Undo button is active **When** pressed **Then** currentTurnIndex/turnStartedAt/status restored from undoSnapshot, undoSnapshot set to null
3. **Given** no snapshot exists **When** viewing Undo button **Then** visually disabled, cannot be tapped
4. **Given** Undo button near "다음 턴" **When** viewing layout **Then** Undo is noticeably smaller and secondary style

## Tasks / Subtasks

- [x] Task 1: undoTurn 액션 (AC: #2)
  - [x] undoSnapshot에서 state 복원, snapshot null 처리

- [x] Task 2: UndoButton 컴포넌트 (AC: #1, #3, #4)
  - [x] undoSnapshot null 체크로 disabled 처리
  - [x] 작은 amber 스타일 (다음 턴 대비 보조)

## Dev Agent Record

### Agent Model Used
claude-sonnet-4-6 (2026-04-03)

### File List
- src/store/gameStore.ts (undoTurn 액션)
- src/components/game/UndoButton.tsx

## Change Log
- 2026-04-03: Story 3.1 구현 완료
