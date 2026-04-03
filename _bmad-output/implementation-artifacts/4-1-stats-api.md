# Story 4.1: 통계 및 게임 기록 API

Status: review

## Story

As a developer,
I want `GET /api/stats` and `GET /api/games` endpoints,
So that the dashboard UI can display accurate win records.

## Acceptance Criteria

1. **Given** games saved **When** GET /api/stats called **Then** returns `{ playerId, name, wins, participations, winRate }[]`
2. **Given** games saved **When** GET /api/games called **Then** returns 10 most recent with winner name and participant names, ordered by playedAt desc
3. **Given** no games **When** either endpoint called **Then** stats returns 0 values, games returns []

## Tasks / Subtasks

- [x] Task 1: GET /api/stats 구현 (AC: #1, #3)
  - [x] playerIds JSON.parse로 participations 집계
  - [x] winnerId로 wins 집계
  - [x] winRate = wins / participations (0 if participations=0)

- [x] Task 2: GET /api/games 구현 (AC: #2, #3)
  - [x] take: 10, orderBy playedAt desc
  - [x] winner.name include
  - [x] playerIds JSON.parse → 이름 목록 반환

## Dev Agent Record

### Agent Model Used
claude-sonnet-4-6 (2026-04-03)

### Completion Notes List
- 검증: POST /api/games → GET /api/stats 통계 반영 확인

### File List
- src/app/api/stats/route.ts
- src/app/api/games/route.ts (GET 구현)

## Change Log
- 2026-04-03: Story 4.1 구현 완료
