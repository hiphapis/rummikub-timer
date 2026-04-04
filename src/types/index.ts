export type Player = {
  id: number
  name: string
  avatarUrl?: string
}

export type Game = {
  id: number
  playerIds: string      // JSON string
  turnOrderIds: string   // JSON string
  winnerId: number
  turnDuration: number
  playedAt: string       // ISO 날짜 문자열
}

export type StatsEntry = {
  playerId: number
  name: string
  wins: number
  participations: number
  winRate: number
}
