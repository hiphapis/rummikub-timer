'use client'

import { cn } from '@/lib/utils'
import type { StatsEntry } from '@/types'

interface DashboardStatsProps {
  stats: StatsEntry[]
  totalGames: number
}

export function DashboardStats({ stats, totalGames }: DashboardStatsProps) {
  if (totalGames === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center text-gray-500">
        아직 게임 기록이 없습니다 🎲
      </div>
    )
  }

  const maxWins = Math.max(...stats.map((s) => s.wins))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">전적 현황</h2>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-600">
          총 {totalGames}게임
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((entry) => {
          const isTopWinner = entry.wins === maxWins && maxWins > 0
          return (
            <div
              key={entry.playerId}
              className={cn(
                'flex flex-col items-center gap-1 rounded-2xl border-2 p-4 text-center transition-all',
                isTopWinner
                  ? 'border-yellow-400 bg-yellow-50 shadow-md'
                  : 'border-gray-200 bg-white'
              )}
            >
              {isTopWinner && <span className="text-lg">🥇</span>}
              <div className="text-base font-bold text-gray-800">{entry.name}</div>
              <div className="text-2xl font-bold text-blue-600">{entry.wins}승</div>
              <div className="text-xs text-gray-500">{entry.participations}전</div>
              <div className="text-sm font-medium text-gray-600">
                {entry.participations > 0
                  ? `${Math.round(entry.winRate * 100)}%`
                  : '-'}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
