import { supabase } from '@/lib/supabase'
import { PlayerSelector } from '@/components/home/PlayerSelector'
import { DashboardStats } from '@/components/home/DashboardStats'
import { GameHistory } from '@/components/home/GameHistory'
import { WinChart } from '@/components/home/WinChart'
import type { StatsEntry } from '@/types'
import type { DayWinData } from '@/components/home/WinChart'

export const dynamic = 'force-dynamic'

async function getData() {
  const [{ data: players }, { data: games }] = await Promise.all([
    supabase.from('Player').select('id, name, avatarUrl').order('id'),
    supabase.from('Game').select('id, playerIds, winnerId, turnDuration, playedAt').order('playedAt', { ascending: true }),
  ])

  const safePlayers = players ?? []
  const safeGames = games ?? []

  const playerMap = new Map(safePlayers.map((p) => [p.id, p.name]))
  const playerNames = safePlayers.map((p) => p.name)

  const statsMap = new Map<number, { wins: number; participations: number }>(
    safePlayers.map((p) => [p.id, { wins: 0, participations: 0 }])
  )
  for (const game of safeGames) {
    const ids: number[] = JSON.parse(game.playerIds)
    for (const pid of ids) {
      const e = statsMap.get(pid)
      if (e) e.participations++
    }
    const we = statsMap.get(game.winnerId)
    if (we) we.wins++
  }

  const stats: StatsEntry[] = safePlayers.map((p) => {
    const e = statsMap.get(p.id) ?? { wins: 0, participations: 0 }
    return {
      playerId: p.id,
      name: p.name,
      wins: e.wins,
      participations: e.participations,
      winRate: e.participations > 0 ? e.wins / e.participations : 0,
    }
  })

  const gameRecords = [...safeGames]
    .reverse()
    .slice(0, 5)
    .map((game) => {
      const ids: number[] = JSON.parse(game.playerIds)
      return {
        id: game.id,
        winnerName: playerMap.get(game.winnerId) ?? '알 수 없음',
        participants: ids.map((id) => playerMap.get(id) ?? '?'),
        playedAt: game.playedAt,
      }
    })

  const dayMap = new Map<string, DayWinData>()
  for (const game of safeGames) {
    const d = new Date(game.playedAt)
    const label = `${d.getMonth() + 1}/${d.getDate()}`
    if (!dayMap.has(label)) {
      const entry: DayWinData = { date: label }
      for (const name of playerNames) entry[name] = 0
      dayMap.set(label, entry)
    }
    const entry = dayMap.get(label)!
    const winnerName = playerMap.get(game.winnerId) ?? ''
    if (winnerName) entry[winnerName] = (entry[winnerName] as number) + 1
  }
  const chartData = Array.from(dayMap.values())

  return { players: safePlayers, playerNames, stats, gameRecords, totalGames: safeGames.length, chartData }
}

export default async function HomePage() {
  const { players, playerNames, stats, gameRecords, totalGames, chartData } = await getData()

  return (
    <main className="min-h-screen bg-[#f7f7fa] p-6">
      <div className="mx-auto max-w-5xl">
        {/* 헤더 */}
        <div className="mb-10">
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">루미큐브 타이머</h1>
          <p className="mt-1 text-sm text-gray-400">가족 전적 & 턴 타이머</p>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
          {/* 왼쪽: 플레이어 선택 */}
          <div className="flex-1 rounded-2xl bg-white p-6 shadow-[0_1px_4px_rgba(0,0,0,0.06),0_4px_16px_rgba(0,0,0,0.04)]">
            <PlayerSelector />
          </div>

          {/* 오른쪽: 대시보드 */}
          <div className="flex flex-col gap-5 lg:w-[420px]">
            <div className="rounded-2xl bg-white p-6 shadow-[0_1px_4px_rgba(0,0,0,0.06),0_4px_16px_rgba(0,0,0,0.04)]">
              <DashboardStats stats={stats} totalGames={totalGames} />
            </div>
            {gameRecords.length > 0 && (
              <div className="rounded-2xl bg-white p-6 shadow-[0_1px_4px_rgba(0,0,0,0.06),0_4px_16px_rgba(0,0,0,0.04)]">
                <GameHistory games={gameRecords} />
              </div>
            )}
          </div>
        </div>

        {/* 하단: 차트 */}
        {chartData.length > 0 && (
          <div className="mt-6 rounded-2xl bg-white p-6 shadow-[0_1px_4px_rgba(0,0,0,0.06),0_4px_16px_rgba(0,0,0,0.04)]">
            <WinChart data={chartData} players={playerNames} />
          </div>
        )}
      </div>
    </main>
  )
}
