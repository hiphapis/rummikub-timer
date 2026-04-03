'use client'

import { cn } from '@/lib/utils'
import { useGameStore } from '@/store/gameStore'
import type { Player } from '@/types'

const ORDER_LABELS = ['1st', '2nd', '3rd', '4th']
const ORDER_COLORS = [
  'bg-blue-500 text-white',
  'bg-green-500 text-white',
  'bg-orange-500 text-white',
  'bg-purple-500 text-white',
]

interface TurnOrderPickerProps {
  players: Player[]
}

export function TurnOrderPicker({ players }: TurnOrderPickerProps) {
  const { pendingTurnOrder, moveTurnOrder, shufflePendingOrder } = useGameStore()

  const orderedPlayers = pendingTurnOrder
    .map((id) => players.find((p) => p.id === id))
    .filter(Boolean) as Player[]

  if (orderedPlayers.length < 2) return null

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-700">게임 순서</h3>
        <button
          onClick={shufflePendingOrder}
          className="flex items-center gap-1.5 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-600 transition-all hover:border-blue-300 hover:bg-blue-50 active:scale-95"
        >
          🔀 랜덤
        </button>
      </div>

      <div className="flex flex-col gap-2">
        {orderedPlayers.map((player, index) => (
          <div
            key={player.id}
            className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3"
          >
            {/* 순번 배지 */}
            <span
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                ORDER_COLORS[index]
              )}
            >
              {ORDER_LABELS[index]}
            </span>

            {/* 플레이어 이름 */}
            <span className="flex-1 text-lg font-semibold text-gray-800">
              {player.name}
            </span>

            {/* ▲▼ 버튼 */}
            <div className="flex gap-1">
              <button
                onClick={() => moveTurnOrder(index, index - 1)}
                disabled={index === 0}
                className={cn(
                  'flex h-12 w-12 items-center justify-center rounded-xl text-xl transition-all',
                  index === 0
                    ? 'cursor-not-allowed text-gray-300'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 active:scale-90'
                )}
              >
                ▲
              </button>
              <button
                onClick={() => moveTurnOrder(index, index + 1)}
                disabled={index === orderedPlayers.length - 1}
                className={cn(
                  'flex h-12 w-12 items-center justify-center rounded-xl text-xl transition-all',
                  index === orderedPlayers.length - 1
                    ? 'cursor-not-allowed text-gray-300'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 active:scale-90'
                )}
              >
                ▼
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
