'use client'

import { cn } from '@/lib/utils'
import type { Player } from '@/types'

interface PlayerTurnCardProps {
  players: Player[]
  currentPlayerId: number
}

export function PlayerTurnCard({ players, currentPlayerId }: PlayerTurnCardProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-3">
        {players.map((player) => {
          const isCurrent = player.id === currentPlayerId
          return (
            <div
              key={player.id}
              className={cn(
                'rounded-xl border-2 px-5 py-3 font-semibold transition-all',
                isCurrent
                  ? 'scale-110 border-blue-600 bg-blue-600 text-2xl text-white shadow-lg'
                  : 'border-gray-200 bg-white text-base text-gray-500'
              )}
            >
              {isCurrent && <span className="mr-1">▶</span>}
              {player.name}
            </div>
          )
        })}
      </div>

      {/* 현재 플레이어 이름 강조 */}
      <div className="text-center">
        <span className="text-sm font-medium text-gray-500">현재 차례</span>
        <div className="text-4xl font-bold text-blue-700">
          {players.find((p) => p.id === currentPlayerId)?.name ?? ''}
        </div>
      </div>
    </div>
  )
}
