# Story 1.2: 플레이어 선택 화면

Status: review

## Story

As a user,
I want to see the 5 family members and select 2~4 participants for the game,
So that I can set up the game with the right players before starting.

## Acceptance Criteria

1. **Given** I open the home page **When** the page loads **Then** all 5 family members are displayed as selectable cards with their names, each clearly showing selected state
2. **Given** I tap a player card **When** tapped **Then** the player toggles between selected/unselected (touch target ≥ 44×44pt)
3. **Given** 4 players are already selected **When** I tap a 5th unselected player **Then** that card is visually disabled and cannot be selected
4. **Given** fewer than 2 players are selected **When** I view "게임 시작" **Then** the button is disabled
5. **Given** 2 or more players are selected **When** I view "게임 시작" **Then** the button is active and tappable

## Tasks / Subtasks

- [x] Task 1: PlayerSelector 컴포넌트 구현 (AC: #1~#3)
  - [x] `src/components/home/PlayerSelector.tsx` 작성
  - [x] 선택/비선택/비활성화 상태 UI 구현
  - [x] 44pt+ 터치 타겟 확보

- [x] Task 2: 게임 시작 버튼 및 라우팅 (AC: #4, #5)
  - [x] 2명 미만 시 버튼 비활성화
  - [x] `startGame()` 호출 후 `/game` 라우팅

- [x] Task 3: Zustand gameStore 구현
  - [x] `src/store/gameStore.ts` 작성 (selectedPlayerIds, togglePlayer, startGame)

- [x] Task 4: 홈 페이지에 PlayerSelector 통합
  - [x] `src/app/page.tsx` 업데이트

## Dev Notes

- Zustand persist 미들웨어 사용 — localStorage 저장
- max 4명 선택 제한은 store의 `togglePlayer` 내에서 처리

## Dev Agent Record

### Agent Model Used
claude-sonnet-4-6 (2026-04-03)

### Completion Notes List
- PlayerSelector.tsx: 카드 grid, 선택/비활성 스타일, 44pt+ 터치 타겟
- gameStore.ts: togglePlayer (max 4), startGame (shuffle), persist

### File List
- src/store/gameStore.ts
- src/components/home/PlayerSelector.tsx
- src/app/page.tsx

## Change Log
- 2026-04-03: Story 1.2 구현 완료
