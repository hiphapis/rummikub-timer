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
      <div className="py-8 text-center text-sm text-gray-400">
        아직 게임 기록이 없습니다
      </div>
    )
  }

  const maxWins = Math.max(...stats.map((s) => s.wins))

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold tracking-tight text-gray-900">전적 현황</h2>
        <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-500">
          {totalGames}게임
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((entry) => {
          const isTopWinner = entry.wins === maxWins && maxWins > 0
          return (
            <div
              key={entry.playerId}
              className={cn(
                'flex flex-col items-center gap-1.5 rounded-xl p-3 text-center transition-all',
                isTopWinner
                  ? 'bg-amber-50 ring-1 ring-amber-200'
                  : 'bg-gray-50 ring-1 ring-gray-100'
              )}
            >
              {isTopWinner && <span className="text-base">🥇</span>}
              <div className="text-sm font-semibold text-gray-700">{entry.name}</div>
              <div className="text-xl font-bold text-indigo-600">{entry.wins}승</div>
              <div className="text-xs text-gray-400">
                {entry.participations > 0
                  ? `${Math.round(entry.winRate * 100)}% · ${entry.participations}전`
                  : '-'}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
