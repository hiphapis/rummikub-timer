# Story 3.2: 게임 종료 및 승자 선택 모달

Status: review

## Story

As a user,
I want to end the game and select the winner from a modal overlay,
So that I can identify the winner before saving the result.

## Acceptance Criteria

1. **Given** game is running **When** I press "게임 종료" **Then** winner selection modal appears with all participants
2. **Given** modal is open **When** I tap a player **Then** that player is highlighted as selected winner
3. **Given** no winner selected **When** viewing "저장" button **Then** "저장" is disabled
4. **Given** winner selected **When** viewing "저장" **Then** "저장" is active
5. **Given** modal is open **When** I press "취소" **Then** modal closes, game continues unchanged
6. **Given** "게임 종료" button **When** viewing game screen **Then** secondary/tertiary style to prevent accidental taps

## Tasks / Subtasks

- [x] Task 1: endGame 액션 구현 (AC: #1)
  - [x] status='ended' 설정

- [x] Task 2: WinnerModal 컴포넌트 (AC: #1~#5)
  - [x] 참가자 목록 표시
  - [x] 승자 선택 상태 관리
  - [x] 저장 버튼 disabled 처리
  - [x] 취소 시 status='running' 복원

- [x] Task 3: 게임 종료 버튼 보조 스타일 (AC: #6)
  - [x] TurnControls에서 border+작은 크기로 배치

## Dev Agent Record

### Agent Model Used
claude-sonnet-4-6 (2026-04-03)

### File List
- src/store/gameStore.ts (endGame 액션)
- src/components/game/WinnerModal.tsx
- src/components/game/TurnControls.tsx

## Change Log
- 2026-04-03: Story 3.2 구현 완료
