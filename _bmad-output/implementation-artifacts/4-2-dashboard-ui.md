# Story 4.2: 전적 대시보드 UI

Status: review

## Story

As a user,
I want to see each player's win statistics and recent game history on the home screen,
So that I can quickly check who is winning overall.

## Acceptance Criteria

1. **Given** home page loads **When** dashboard renders **Then** 5 players shown as stat cards (name, wins, participations, win rate), total games displayed
2. **Given** player with most wins **When** dashboard renders **Then** that player visually highlighted (🥇, gold border)
3. **Given** recent games exist **When** viewing game history **Then** 5 most recent shown with winner name and date
4. **Given** no games yet **When** viewing dashboard **Then** "아직 게임 기록이 없습니다" empty state
5. **Given** home page on iPad landscape **When** viewing **Then** player selector and dashboard both clearly visible

## Tasks / Subtasks

- [x] Task 1: DashboardStats 컴포넌트 (AC: #1, #2, #4)
  - [x] 5명 stat card grid
  - [x] 최다 승자 gold border + 🥇
  - [x] 게임 없을 때 empty state

- [x] Task 2: GameHistory 컴포넌트 (AC: #3)
  - [x] 5게임 목록, 승자 이름 + 날짜

- [x] Task 3: 홈 페이지 레이아웃 통합 (AC: #5)
  - [x] lg:flex-row 레이아웃 (PlayerSelector 왼쪽, Dashboard 오른쪽)
  - [x] force-dynamic 설정

## Dev Agent Record

### Agent Model Used
claude-sonnet-4-6 (2026-04-03)

### File List
- src/components/home/DashboardStats.tsx
- src/components/home/GameHistory.tsx
- src/app/page.tsx

## Change Log
- 2026-04-03: Story 4.2 구현 완료
