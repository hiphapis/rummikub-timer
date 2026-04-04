'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useGameStore } from '@/store/gameStore'
import { TurnOrderPicker } from './TurnOrderPicker'
import type { Player } from '@/types'

function PlayerAvatar({ player, selected }: { player: Player; selected: boolean }) {
  const [imgError, setImgError] = useState(false)
  const initials = player.name.slice(0, 1)

  const avatarSrc = player.avatarUrl
    ?? `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(player.name)}&backgroundType=gradientLinear&backgroundColor=6366f1,8b5cf6`

  if (!imgError) {
    return (
      <img
        src={avatarSrc}
        alt={player.name}
        onError={() => setImgError(true)}
        className="w-12 h-12 rounded-full object-cover"
      />
    )
  }

  return (
    <div className={cn(
      'w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold',
      selected ? 'bg-indigo-400/30 text-white' : 'bg-gray-100 text-gray-500'
    )}>
      {initials}
    </div>
  )
}

export function PlayerSelector() {
  const router = useRouter()
  const { selectedPlayerIds, togglePlayer, startGame } = useGameStore()
  const [players, setPlayers] = useState<Player[]>([])

  useEffect(() => {
    fetch('/api/players')
      .then((r) => r.json())
      .then(setPlayers)
      .catch(console.error)
  }, [])

  const isMaxSelected = selectedPlayerIds.length >= 4
  const canStart = selectedPlayerIds.length >= 2

  function handleStart() {
    if (!canStart) return
    startGame()
    router.push('/game')
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold tracking-tight text-gray-900">참가자 선택</h2>
        <p className="mt-0.5 text-sm text-gray-400">2~4명을 선택하세요</p>
      </div>

      {/* 플레이어 카드 */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {players.map((player) => {
          const isSelected = selectedPlayerIds.includes(player.id)
          const isDisabled = !isSelected && isMaxSelected

          return (
            <button
              key={player.id}
              onClick={() => !isDisabled && togglePlayer(player.id)}
              disabled={isDisabled}
              className={cn(
                'relative flex flex-col items-center justify-center gap-2 rounded-xl p-4 text-sm font-medium transition-all duration-150',
                'min-h-[100px]',
                isSelected
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 ring-0'
                  : isDisabled
                  ? 'cursor-not-allowed bg-gray-50 text-gray-300 ring-1 ring-gray-100'
                  : 'bg-white text-gray-700 ring-1 ring-gray-200 hover:ring-indigo-300 hover:bg-indigo-50 hover:text-indigo-700'
              )}
            >
              {isSelected && (
                <span className="absolute right-2 top-2 text-xs text-indigo-200">✓</span>
              )}
              <PlayerAvatar player={player} selected={isSelected} />
              <span>{player.name}</span>
            </button>
          )
        })}
      </div>

      {/* 순서 조정 */}
      {selectedPlayerIds.length >= 1 && <TurnOrderPicker players={players} />}

      {/* 하단 바 */}
      <div className="flex items-center gap-4">
        <span className="text-xs text-gray-400">
          {selectedPlayerIds.length}명 선택{isMaxSelected && ' · 최대'}
        </span>
        <button
          onClick={handleStart}
          disabled={!canStart}
          className={cn(
            'ml-auto rounded-xl px-8 py-3 text-base font-semibold tracking-tight transition-all duration-150',
            canStart
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.98]'
              : 'cursor-not-allowed bg-gray-100 text-gray-300'
          )}
        >
          게임 시작
        </button>
      </div>
    </div>
  )
}
