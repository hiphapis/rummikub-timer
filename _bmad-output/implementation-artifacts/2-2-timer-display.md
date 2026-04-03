# Story 2.2: 게임 진행 화면 — 타이머 및 현재 턴 플레이어 표시

Status: review

## Story

As a user,
I want to see the current turn player's name prominently and a 60-second countdown timer,
So that everyone at the table knows whose turn it is and how much time remains.

## Acceptance Criteria

1. **Given** game is running **When** viewing `/game` **Then** current player name is large+highlighted, all players listed, timer shows remaining seconds
2. **Given** timer is running **When** each second passes **Then** displayed seconds decrease using `Date.now() - turnStartedAt`
3. **Given** 10 or fewer seconds remain **When** timer updates **Then** timer changes to warning visual (red)
4. **Given** timer reaches 0 **When** countdown completes **Then** alert sound plays, time-expired state shown
5. **Given** iPad screen turns off and back on **When** visibilitychange fires **Then** timer recalculates from turnStartedAt
6. **Given** iPad landscape mode **When** layout renders **Then** timer and current player info are large and readable

## Tasks / Subtasks

- [x] Task 1: useGameTimer 훅 구현 (AC: #2, #5)
  - [x] Date.now() 기반 남은 시간 계산
  - [x] Page Visibility API 통합
  - [x] setInterval 250ms (UI 업데이트)

- [x] Task 2: TimerDisplay 컴포넌트 (AC: #1, #3, #4)
  - [x] 10초 이하 빨간색 경고
  - [x] 0초 시간초과 상태 표시

- [x] Task 3: PlayerTurnCard 컴포넌트 (AC: #1)
  - [x] 현재 플레이어 강조 (배경색, border, scale, ▶ 아이콘)

- [x] Task 4: useAudio 훅 (AC: #4)
  - [x] AudioContext + iOS Safari 첫 터치 unlock
  - [x] 시간 초과 시 비프음 (파일 없으면 oscillator 폴백)

- [x] Task 5: 게임 페이지 landscape 레이아웃 (AC: #6)
  - [x] `landscape:flex-row` Tailwind 클래스

## Dev Agent Record

### Agent Model Used
claude-sonnet-4-6 (2026-04-03)

### Completion Notes List
- useGameTimer: 250ms interval, expired flag ref로 중복 호출 방지
- useAudio: webkitAudioContext 폴백, timeout.mp3 없으면 oscillator 880Hz 비프
- 가로 모드: landscape: 미디어 쿼리 Tailwind

### File List
- src/hooks/useGameTimer.ts
- src/hooks/useAudio.ts
- src/components/game/TimerDisplay.tsx
- src/components/game/PlayerTurnCard.tsx
- src/app/game/page.tsx

## Change Log
- 2026-04-03: Story 2.2 구현 완료
