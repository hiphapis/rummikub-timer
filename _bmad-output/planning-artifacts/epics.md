---
stepsCompleted: [1, 2, 3]
inputDocuments:
  - _bmad-output/planning-artifacts/prd.md
  - _bmad-output/planning-artifacts/architecture.md
---

# 루미큐브-타이머 - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for 루미큐브-타이머, decomposing the requirements from the PRD and Architecture into implementable stories.

## Requirements Inventory

### Functional Requirements

FR-001: 기본 가족 구성원 5명을 리스트/카드 형태로 표시한다
FR-002: 체크박스/토글 형태로 플레이어를 선택할 수 있다
FR-003: 최대 4명까지만 선택 가능하며, 4명 선택 시 나머지는 선택 불가 처리한다
FR-004: 2명 미만이면 게임 시작 버튼이 비활성화된다
FR-005: 게임 시작 버튼을 누르면 선택된 플레이어들로 게임이 시작된다
FR-006: 플레이 순서는 랜덤 셔플한다
FR-007: 첫 번째 플레이어 턴부터 시작하고 타이머는 즉시 카운트다운 시작한다
FR-008: 현재 턴 플레이어를 가장 눈에 띄게 표시한다 (이름 크게, 하이라이트)
FR-009: 기본 60초 타이머를 1초 단위로 화면에 표시한다
FR-010: 남은 시간이 10초 이하일 때 시각적으로 강조한다
FR-011: 0초가 되면 경고음을 재생하고 시간 종료 상태를 화면에 표시한다
FR-012: 다음 턴 버튼을 누르면 다음 플레이어로 턴이 넘어간다
FR-013: 턴 전환 시 타이머가 60초로 초기화되고 즉시 카운트다운이 재시작된다
FR-014: 마지막 플레이어 다음은 첫 번째 플레이어로 순환한다
FR-015: Undo 버튼으로 직전 턴 상태(플레이어 인덱스, 타이머 시작 시각, 상태)를 복원한다
FR-016: 게임 종료 버튼을 누르면 승자를 선택할 수 있는 모달을 표시한다
FR-017: 참가자 중 한 명을 승자로 선택하고 저장할 수 있다
FR-018: 게임 결과(참가자, 플레이 순서, 승자, 시작/종료 시각)를 DB에 저장한다
FR-019: 전체 게임 수를 대시보드에 표시한다
FR-020: 플레이어별 승리 횟수, 참가 횟수, 승률을 대시보드에 표시한다
FR-021: 최근 게임 목록을 대시보드에 표시한다 (5~10개)
FR-022: 최다 우승자 등 추가 통계를 대시보드에 표시한다 (optional)

### NonFunctional Requirements

NFR-001: iPad Safari 가로 모드 우선 UI, 터치 타겟은 44×44pt 이상
NFR-002: 턴 전환 시 지연이 없어야 한다 (즉시 반응)
NFR-003: Undo 시 즉시 이전 상태가 복원되어야 한다
NFR-004: 타이머는 사용자가 체감상 정확해야 한다 (드리프트 없음)
NFR-005: 게임 결과는 DB에 영구 저장되어야 한다
NFR-006: 화면이 꺼진 상태에서도 타이머가 정확하게 동작해야 한다
NFR-007: 현재 턴 하이라이트는 색상 외에도 크기/테두리/라벨로 구분 권장
NFR-008: 사운드 외 시각적 피드백도 제공 권장
NFR-009: localStorage 기반 게임 상태 임시 저장으로 새로고침 복구 지원 (P1)

### Additional Requirements

Architecture에서 추출한 기술 요구사항:

- 프로젝트 초기화 스타터: `create-next-app --typescript --tailwind --app --eslint --src-dir` + shadcn/ui + zustand + prisma — **Epic 1 Story 1 필수**
- Prisma + SQLite 스키마 설정 및 마이그레이션 (`prisma migrate dev`)
- 5명 플레이어 시드 데이터 삽입 (`prisma/seed.ts`: 김요한, 조승희, 백선미, 조혜진, 조율)
- `Date.now()` 절대 시간 기반 타이머 구현 — setInterval 드리프트 방지
- Page Visibility API 통합 — 화면 꺼짐/복귀 시 타이머 즉시 재계산
- AudioContext iOS Safari 첫 터치 unlock 처리 (`useAudio` 훅)
- Zustand `undoSnapshot` 게임 상태와 명확히 분리하여 관리
- API Route Handlers 4개: `GET /api/players`, `GET /api/games`, `POST /api/games`, `GET /api/stats`
- `next start`로 실행, iPad는 LAN IP(`192.168.x.x:3000`)로 접속

### UX Design Requirements

PRD 기반 UX 요구사항:

UX-DR1: 다음 턴 버튼은 게임 화면에서 가장 크고 가장 눈에 띄는 버튼으로 배치한다
UX-DR2: 타이머 숫자는 화면 중심에 크게 배치하고, 10초 이하 시 빨간색 등 시각적 경고를 추가한다
UX-DR3: 현재 턴 플레이어는 테두리/배경색/배지 등으로 강조하며, 색상 외 보조 수단도 함께 사용한다
UX-DR4: Undo 버튼은 다음 턴 버튼 근처에 배치하되, 보조 액션으로 보이도록 크기와 스타일을 구분한다
UX-DR5: Undo 가능한 상태에서만 Undo 버튼이 활성화된다
UX-DR6: 게임 종료 버튼은 실수 터치를 방지하도록 보조 스타일로 표시한다
UX-DR7: 플레이어 선택 영역은 손가락으로 누르기 쉬운 크기(충분한 터치 타겟)로 구성한다
UX-DR8: 대시보드는 표보다 카드 중심으로 구성하고, 이름과 숫자가 충분히 크게 보여야 한다
UX-DR9: 승자 저장 후 새 게임 시작 화면 또는 대시보드로 이동할 수 있도록 안내한다
UX-DR10: 가로 모드에서 타이머와 현재 턴 정보가 크게 보이도록 레이아웃을 구성한다

### FR Coverage Map

FR-001: Epic 1 — 플레이어 목록 표시
FR-002: Epic 1 — 플레이어 선택 토글
FR-003: Epic 1 — 최대 4명 선택 제한
FR-004: Epic 1 — 2명 미만 시 게임 시작 버튼 비활성화
FR-005: Epic 2 — 게임 시작 (선택된 플레이어로 게임 생성)
FR-006: Epic 2 — 플레이 순서 랜덤 셔플
FR-007: Epic 2 — 첫 턴 시작 및 타이머 즉시 카운트다운
FR-008: Epic 2 — 현재 턴 플레이어 강조 표시
FR-009: Epic 2 — 60초 타이머 1초 단위 표시
FR-010: Epic 2 — 10초 이하 시각적 경고
FR-011: Epic 2 — 0초 경고음 및 시간 종료 상태 표시
FR-012: Epic 2 — 다음 턴 버튼으로 턴 전환
FR-013: Epic 2 — 턴 전환 시 타이머 60초 초기화 및 재시작
FR-014: Epic 2 — 마지막 플레이어 → 첫 플레이어 순환
FR-015: Epic 3 — Undo (직전 턴 상태 복원)
FR-016: Epic 3 — 게임 종료 버튼 → 승자 선택 모달 표시
FR-017: Epic 3 — 승자 선택 및 저장
FR-018: Epic 3 — 게임 결과 DB 저장
FR-019: Epic 4 — 전체 게임 수 표시
FR-020: Epic 4 — 플레이어별 승수/참가 횟수/승률 표시
FR-021: Epic 4 — 최근 게임 목록 표시
FR-022: Epic 4 — 최다 우승자 등 추가 통계 표시

## Epic List

### Epic 1: 앱 기반 구축 및 플레이어 선택
앱이 실행되고, 가족 5명이 시드 데이터로 등록되어 있으며, 사용자가 게임 참가자를 선택할 수 있다.
**FRs covered:** FR-001, FR-002, FR-003, FR-004
**Architecture requirements:** 프로젝트 초기화, Prisma 스키마, 시드 데이터, GET /api/players

### Epic 2: 게임 시작 및 턴 타이머 진행
선택된 플레이어들로 게임을 시작하고, 1분 타이머와 함께 턴을 진행하며 다음 턴으로 넘길 수 있다.
**FRs covered:** FR-005, FR-006, FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-013, FR-014
**UX covered:** UX-DR1, UX-DR2, UX-DR3, UX-DR10

### Epic 3: Undo 및 게임 종료/승자 저장
실수로 넘긴 턴을 되돌리고, 게임을 종료하여 승자를 선택한 뒤 결과를 DB에 저장할 수 있다.
**FRs covered:** FR-015, FR-016, FR-017, FR-018
**UX covered:** UX-DR4, UX-DR5, UX-DR6, UX-DR9

### Epic 4: 전적 대시보드
플레이어별 승수/승률과 최근 게임 기록을 홈 화면 대시보드에서 바로 확인할 수 있다.
**FRs covered:** FR-019, FR-020, FR-021, FR-022
**UX covered:** UX-DR7, UX-DR8

---

## Epic 1: 앱 기반 구축 및 플레이어 선택

앱이 실행되고, 가족 5명이 시드 데이터로 등록되어 있으며, 사용자가 게임 참가자를 선택할 수 있다.

### Story 1.1: 프로젝트 초기화 및 DB 기반 구축

As a developer,
I want to set up the Next.js project with TypeScript, Tailwind, Prisma, and SQLite, and seed the 5 family players,
So that the app runs locally and the database is ready for all game features.

**Acceptance Criteria:**

**Given** an empty project directory
**When** I run `npm run dev`
**Then** the Next.js app starts on localhost:3000 without errors

**Given** the Prisma schema is configured
**When** I run `npx prisma migrate dev`
**Then** the SQLite database is created with Player and Game tables matching the architecture schema

**Given** the seed script is configured
**When** I run `npx prisma db seed`
**Then** 5 players are inserted: 김요한, 조승희, 백선미, 조혜진, 조율

**Given** the seed data exists
**When** I call `GET /api/players`
**Then** the endpoint returns a JSON array of all 5 players with id and name fields

**Given** the app is running on a Mac
**When** an iPad on the same LAN accesses `http://[local-ip]:3000`
**Then** the home page loads correctly in iPad Safari

---

### Story 1.2: 플레이어 선택 화면

As a user,
I want to see the 5 family members and select 2~4 participants for the game,
So that I can set up the game with the right players before starting.

**Acceptance Criteria:**

**Given** I open the home page
**When** the page loads
**Then** all 5 family members are displayed as selectable cards with their names
**And** each card clearly shows whether it is selected (color + check icon or equivalent)

**Given** I tap a player card
**When** the card is tapped
**Then** the player is toggled between selected and unselected states
**And** the touch target is at least 44×44pt for comfortable iPad use

**Given** 4 players are already selected
**When** I try to tap a 5th unselected player
**Then** that card is visually disabled and cannot be selected

**Given** fewer than 2 players are selected
**When** I view the "게임 시작" button
**Then** the button is disabled and unclickable

**Given** 2 or more players are selected (up to 4)
**When** I view the "게임 시작" button
**Then** the button is active and tappable

---

## Epic 2: 게임 시작 및 턴 타이머 진행

선택된 플레이어들로 게임을 시작하고, 1분 타이머와 함께 턴을 진행하며 다음 턴으로 넘길 수 있다.

### Story 2.1: 게임 시작 및 Zustand 게임 상태 초기화

As a user,
I want to press "게임 시작" to begin the game with selected players in a random turn order,
So that the game starts immediately with a fair randomized sequence.

**Acceptance Criteria:**

**Given** 2~4 players are selected on the home page
**When** I press "게임 시작"
**Then** the app navigates to the `/game` page

**Given** the `/game` page loads
**When** the game initializes
**Then** the Zustand store contains: `status='running'`, `currentTurnIndex=0`, `turnStartedAt=Date.now()`, `turnDuration=60`, `turnOrder` as a randomly shuffled array of the selected player IDs

**Given** I navigate directly to `/game` without selecting players
**When** the page loads
**Then** I am redirected back to the home page (`/`)

---

### Story 2.2: 게임 진행 화면 — 타이머 및 현재 턴 플레이어 표시

As a user,
I want to see the current turn player's name prominently and a 60-second countdown timer,
So that everyone at the table knows whose turn it is and how much time remains.

**Acceptance Criteria:**

**Given** the game is running
**When** I view the `/game` page
**Then** the current turn player's name is displayed in large, prominent text with visual highlight (background color, border, or badge)
**And** all selected players are listed with the current player visually emphasized
**And** the timer displays the remaining seconds in large text at the center of the screen

**Given** the timer is running
**When** each second passes
**Then** the displayed seconds decrease by 1
**And** the time is calculated using `Date.now() - turnStartedAt` (not setInterval counter accumulation)

**Given** 10 or fewer seconds remain
**When** the timer updates
**Then** the timer display changes to a warning visual state (e.g., red color)

**Given** the timer reaches 0
**When** the countdown completes
**Then** an alert sound plays (AudioContext with iOS Safari first-touch unlock)
**And** the screen shows a clear time-expired state

**Given** the iPad screen turns off and then back on
**When** the `visibilitychange` event fires with `visibilityState === 'visible'`
**Then** the timer immediately recalculates remaining time from `turnStartedAt`
**And** the displayed time is accurate (no drift from screen-off period)

**Given** the page is viewed on iPad in landscape mode
**When** the layout renders
**Then** the timer and current turn player info are large and easily readable

---

### Story 2.3: 다음 턴 버튼으로 턴 전환

As a user,
I want to press a large "다음 턴" button to advance to the next player,
So that turns transition quickly and smoothly.

**Acceptance Criteria:**

**Given** the game is running
**When** I view the `/game` page
**Then** the "다음 턴" button is the largest and most visually prominent element on screen
**And** it is comfortably tappable on iPad (well above 44×44pt minimum)

**Given** I press "다음 턴"
**When** the button is tapped
**Then** the `undoSnapshot` is saved with the current `{ currentTurnIndex, turnStartedAt, status }` before advancing
**And** `currentTurnIndex` advances to the next player
**And** `turnStartedAt` is reset to `Date.now()`
**And** the timer immediately displays 60 seconds and begins counting down

**Given** I press "다음 턴" while the current player is the last in the turn order
**When** the turn advances
**Then** `currentTurnIndex` wraps around to 0 (first player)

---

## Epic 3: Undo 및 게임 종료/승자 저장

실수로 넘긴 턴을 되돌리고, 게임을 종료하여 승자를 선택한 뒤 결과를 DB에 저장할 수 있다.

### Story 3.1: Undo 기능

As a user,
I want to press an "Undo" button to revert to the previous turn,
So that I can recover from accidentally pressing "다음 턴".

**Acceptance Criteria:**

**Given** I have pressed "다음 턴" at least once (undoSnapshot exists)
**When** I view the "Undo" button
**Then** the button is active and tappable

**Given** the Undo button is active
**When** I press "Undo"
**Then** `currentTurnIndex`, `turnStartedAt`, and `status` are restored from `undoSnapshot`
**And** `undoSnapshot` is set to null
**And** the timer display immediately reflects the restored state

**Given** no previous turn snapshot exists (game just started, or Undo was already used)
**When** I view the "Undo" button
**Then** the button is visually disabled and cannot be tapped

**Given** the Undo button is near the "다음 턴" button
**When** I view the layout
**Then** the Undo button is noticeably smaller and stylistically secondary to "다음 턴" to prevent accidental taps

---

### Story 3.2: 게임 종료 및 승자 선택 모달

As a user,
I want to end the game and select the winner from a modal overlay,
So that I can identify the winner before saving the result.

**Acceptance Criteria:**

**Given** the game is running
**When** I press the "게임 종료" button
**Then** a winner selection modal appears listing all game participants

**Given** the modal is open
**When** I tap a player's name
**Then** that player is highlighted as the selected winner

**Given** no winner is selected in the modal
**When** I view the "저장" button
**Then** the "저장" button is disabled

**Given** a winner is selected
**When** I view the "저장" button
**Then** the "저장" button is active

**Given** the modal is open
**When** I press "취소"
**Then** the modal closes and the game continues from its current state unchanged

**Given** the "게임 종료" button
**When** I view it on the game screen
**Then** it is styled as a secondary/tertiary action (smaller, less prominent) to prevent accidental taps

---

### Story 3.3: 게임 결과 저장 및 홈으로 이동

As a user,
I want to save the game result to the database and return to the home screen,
So that the winner is permanently recorded.

**Acceptance Criteria:**

**Given** a winner is selected in the modal
**When** I press "저장"
**Then** a `POST /api/games` request is made with `{ playerIds, turnOrderIds, winnerId, turnDuration, playedAt: new Date() }`
**And** the game record is persisted to the SQLite database

**Given** the save request succeeds
**When** the response is received
**Then** a brief success message is shown
**And** the Zustand game state is reset to `status='idle'`
**And** the app navigates back to the home page (`/`)

**Given** the save request fails (server error)
**When** the error response is received
**Then** an error message is displayed to the user
**And** the game state and modal are preserved so the user can retry

---

## Epic 4: 전적 대시보드

플레이어별 승수/승률과 최근 게임 기록을 홈 화면 대시보드에서 바로 확인할 수 있다.

### Story 4.1: 통계 및 게임 기록 API

As a developer,
I want `GET /api/stats` and `GET /api/games` endpoints that return player statistics and recent game history,
So that the dashboard UI can display accurate win records.

**Acceptance Criteria:**

**Given** games have been saved to the database
**When** `GET /api/stats` is called
**Then** it returns `{ playerId, name, wins, participations, winRate }[]` for all 5 players
**And** `wins` = count of games where `winnerId` matches the player
**And** `participations` = count of games where the player appears in `playerIds`
**And** `winRate` = wins / participations (returns 0 if participations is 0)

**Given** games have been saved to the database
**When** `GET /api/games` is called
**Then** it returns the 10 most recent games, each including the winner's name and the list of participant names (resolved from playerIds)
**And** games are ordered by `playedAt` descending

**Given** no games exist in the database
**When** either endpoint is called
**Then** stats returns all players with 0 values, and games returns an empty array

---

### Story 4.2: 전적 대시보드 UI

As a user,
I want to see each player's win statistics and recent game history on the home screen,
So that I can quickly check who is winning overall.

**Acceptance Criteria:**

**Given** I open the home page
**When** the dashboard data loads
**Then** each of the 5 players is shown as a stats card with: name, wins, participations, win rate
**And** the total number of games played is displayed
**And** the cards are large and readable on iPad

**Given** the player with the most wins
**When** the dashboard renders
**Then** that player is visually highlighted (e.g., gold border, badge, or prominent position) (UX-DR8)

**Given** recent games exist
**When** I view the game history section
**Then** the 5 most recent games are listed, each showing the winner's name and the date played

**Given** no games have been played yet
**When** I view the dashboard section
**Then** a friendly empty state message is displayed (e.g., "아직 게임 기록이 없습니다")

**Given** the dashboard is on the home page alongside the player selector
**When** I view the page on iPad in landscape mode
**Then** both sections are clearly visible and readable without scrolling conflict
