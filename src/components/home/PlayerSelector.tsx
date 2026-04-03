'use client'

import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useGameStore } from '@/store/gameStore'
import { TurnOrderPicker } from './TurnOrderPicker'
import type { Player } from '@/types'

interface PlayerSelectorProps {
  players: Player[]
}

export function PlayerSelector({ players }: PlayerSelectorProps) {
  const router = useRouter()
  const { selectedPlayerIds, togglePlayer, startGame } = useGameStore()

  const isMaxSelected = selectedPlayerIds.length >= 4
  const canStart = selectedPlayerIds.length >= 2

  function handleStart() {
    if (!canStart) return
    startGame()
    router.push('/game')
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-2xl font-bold text-gray-800">참가자 선택 (2~4명)</h2>

      {/* 플레이어 카드 */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {players.map((player) => {
          const isSelected = selectedPlayerIds.includes(player.id)
          const isDisabled = !isSelected && isMaxSelected

          return (
            <button
              key={player.id}
              onClick={() => !isDisabled && togglePlayer(player.id)}
              disabled={isDisabled}
              className={cn(
                'relative flex flex-col items-center justify-center gap-2 rounded-2xl border-2 p-6 text-lg font-semibold transition-all',
                'min-h-[80px] min-w-[80px]',
                isSelected
                  ? 'border-blue-500 bg-blue-500 text-white shadow-md'
                  : isDisabled
                  ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 opacity-50'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-blue-300 hover:bg-blue-50'
              )}
            >
              {isSelected && (
                <span className="absolute right-2 top-2 text-sm">✓</span>
              )}
              <span>{player.name}</span>
            </button>
          )
        })}
      </div>

      {/* 순서 조정 — 2명 이상 선택 시 자동 표시 */}
      {canStart && <TurnOrderPicker players={players} />}

      {/* 하단 바 */}
      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-500">
          {selectedPlayerIds.length}명 선택됨
          {isMaxSelected && ' (최대)'}
        </span>
        <button
          onClick={handleStart}
          disabled={!canStart}
          className={cn(
            'ml-auto rounded-2xl px-10 py-4 text-xl font-bold transition-all',
            canStart
              ? 'bg-blue-600 text-white shadow-md hover:bg-blue-700 active:scale-95'
              : 'cursor-not-allowed bg-gray-200 text-gray-400'
          )}
        >
          게임 시작
        </button>
      </div>
    </div>
  )
}
