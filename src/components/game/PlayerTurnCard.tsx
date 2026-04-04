'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { Player } from '@/types'

interface PlayerTurnCardProps {
  players: Player[]
  currentPlayerId: number
}

export function Avatar({ player, size }: { player: Player; size: 'sm' | 'lg' }) {
  const [imgError, setImgError] = useState(false)
  const initials = player.name.slice(0, 1)

  const sizeClass = size === 'lg'
    ? 'w-20 h-20 text-2xl'
    : 'w-7 h-7 text-xs'

  if (player.avatarUrl && !imgError) {
    return (
      <img
        src={player.avatarUrl}
        alt={player.name}
        onError={() => setImgError(true)}
        className={cn('rounded-full object-cover', sizeClass)}
      />
    )
  }

  return (
    <div className={cn('rounded-full bg-white/20 flex items-center justify-center font-bold text-white', sizeClass)}>
      {initials}
    </div>
  )
}

export function PlayerTurnCard({ players, currentPlayerId }: PlayerTurnCardProps) {
  const currentPlayer = players.find((p) => p.id === currentPlayerId)

  return (
    <div className="flex flex-col items-center gap-3">
      {/* 플레이어 칩 목록 */}
      <div className="flex flex-wrap justify-center gap-2">
        {players.map((player) => {
          const isCurrent = player.id === currentPlayerId
          return (
            <div
              key={player.id}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-all',
                isCurrent
                  ? 'bg-white text-gray-900 shadow-lg shadow-white/10'
                  : 'bg-white/10 text-white/40'
              )}
            >
              {isCurrent && <Avatar player={player} size="sm" />}
              {player.name}
            </div>
          )
        })}
      </div>

      {/* 현재 플레이어 강조 */}
      {currentPlayer && (
        <div className="flex flex-col items-center gap-2">
          <Avatar player={currentPlayer} size="lg" />
          <div
            className="font-bold tracking-tight text-white"
            style={{ fontSize: 'min(10vw, 52px)' }}
          >
            {currentPlayer.name}
          </div>
        </div>
      )}
    </div>
  )
}
