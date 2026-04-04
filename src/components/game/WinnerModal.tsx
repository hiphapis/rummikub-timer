'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useGameStore } from '@/store/gameStore'
import { useGamePersist } from '@/hooks/useGamePersist'
import { cn } from '@/lib/utils'
import type { Player } from '@/types'

interface WinnerModalProps {
  players: Player[]
  onCancel: () => void
}

export function WinnerModal({ players, onCancel }: WinnerModalProps) {
  const router = useRouter()
  const { turnOrder, selectedPlayerIds, turnDuration, currentTurnIndex, startNextGameWithWinner } =
    useGameStore()
  const { saveGame, isSaving, error } = useGamePersist()
  const [selectedWinnerId, setSelectedWinnerId] = useState<number | null>(
    turnOrder[currentTurnIndex] ?? null
  )

  function handleSave() {
    if (!selectedWinnerId) return
    saveGame(
      { playerIds: selectedPlayerIds, turnOrderIds: turnOrder, winnerId: selectedWinnerId, turnDuration },
      () => router.push('/')
    )
  }

  function handleSaveAndNext() {
    if (!selectedWinnerId) return
    saveGame(
      { playerIds: selectedPlayerIds, turnOrderIds: turnOrder, winnerId: selectedWinnerId, turnDuration },
      () => {
        startNextGameWithWinner(selectedWinnerId)
        onCancel()
      },
      { reset: false }
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
        <h2 className="mb-6 text-center text-2xl font-bold text-gray-800">🏆 승자 선택</h2>

        <div className="mb-6 flex flex-col gap-3">
          {players.map((player) => (
            <button
              key={player.id}
              onClick={() => setSelectedWinnerId(player.id)}
              className={cn(
                'rounded-xl border-2 px-6 py-4 text-lg font-semibold transition-all',
                selectedWinnerId === player.id
                  ? 'border-yellow-500 bg-yellow-50 text-yellow-700 shadow-md'
                  : 'border-gray-200 bg-white text-gray-700 hover:border-yellow-300'
              )}
            >
              {selectedWinnerId === player.id && '🥇 '}
              {player.name}
            </button>
          ))}
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>
        )}

        <div className="mb-3 flex gap-3">
          <button
            onClick={onCancel}
            disabled={isSaving}
            className="flex-1 rounded-xl border border-gray-300 py-3 text-base font-medium text-gray-600 hover:bg-gray-50"
          >
            취소
          </button>
          <button
            onClick={handleSave}
            disabled={!selectedWinnerId || isSaving}
            className={cn(
              'flex-1 rounded-xl py-3 text-base font-bold transition-all',
              selectedWinnerId && !isSaving
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'cursor-not-allowed bg-gray-200 text-gray-400'
            )}
          >
            {isSaving ? '저장 중...' : '저장'}
          </button>
        </div>

        <button
          onClick={handleSaveAndNext}
          disabled={!selectedWinnerId || isSaving}
          className={cn(
            'w-full rounded-2xl py-5 text-xl font-bold transition-all',
            selectedWinnerId && !isSaving
              ? 'bg-green-500 text-white shadow-lg hover:bg-green-600 active:scale-[0.98]'
              : 'cursor-not-allowed bg-gray-200 text-gray-400'
          )}
        >
          {isSaving ? '저장 중...' : '저장하고 다음 게임 →'}
        </button>
      </div>
    </div>
  )
}
