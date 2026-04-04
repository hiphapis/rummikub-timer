'use client'

import { cn } from '@/lib/utils'
import { useGameStore } from '@/store/gameStore'
import type { Player } from '@/types'

const ORDER_LABELS = ['1', '2', '3', '4']

interface TurnOrderPickerProps {
  players: Player[]
}

export function TurnOrderPicker({ players }: TurnOrderPickerProps) {
  const { pendingTurnOrder, moveTurnOrder, shufflePendingOrder } = useGameStore()

  const orderedPlayers = pendingTurnOrder
    .map((id) => players.find((p) => p.id === id))
    .filter(Boolean) as Player[]

  if (orderedPlayers.length < 1) return null

  const canReorder = orderedPlayers.length >= 2

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-500">
          {canReorder ? '게임 순서' : '선택된 참가자'}
        </h3>
        {canReorder && (
          <button
            onClick={shufflePendingOrder}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-gray-500 ring-1 ring-gray-200 transition-all hover:ring-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 active:scale-95"
          >
            랜덤 배정
          </button>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        {orderedPlayers.map((player, index) => (
          <div
            key={player.id}
            className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-2.5"
          >
            {/* 순번 배지 */}
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
              {ORDER_LABELS[index]}
            </span>

            {/* 플레이어 이름 */}
            <span className="flex-1 text-sm font-medium text-gray-800">
              {player.name}
            </span>

            {/* ▲▼ 버튼 (2명 이상일 때만) */}
            {canReorder && (
              <div className="flex gap-0.5">
                <button
                  onClick={() => moveTurnOrder(index, index - 1)}
                  disabled={index === 0}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg text-sm transition-all',
                    index === 0
                      ? 'cursor-not-allowed text-gray-200'
                      : 'text-gray-400 hover:bg-white hover:text-gray-700 active:scale-90'
                  )}
                >
                  ↑
                </button>
                <button
                  onClick={() => moveTurnOrder(index, index + 1)}
                  disabled={index === orderedPlayers.length - 1}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg text-sm transition-all',
                    index === orderedPlayers.length - 1
                      ? 'cursor-not-allowed text-gray-200'
                      : 'text-gray-400 hover:bg-white hover:text-gray-700 active:scale-90'
                  )}
                >
                  ↓
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
