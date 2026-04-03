'use client'

import { useGameStore } from '@/store/gameStore'
import { cn } from '@/lib/utils'

export function UndoButton() {
  const { undoSnapshot, undoTurn } = useGameStore()
  const canUndo = undoSnapshot !== null

  return (
    <button
      onClick={undoTurn}
      disabled={!canUndo}
      className={cn(
        'rounded-xl border px-5 py-3 text-sm font-medium transition-all',
        canUndo
          ? 'border-amber-400 bg-amber-50 text-amber-700 hover:bg-amber-100 active:scale-95'
          : 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 opacity-50'
      )}
    >
      ↩ Undo
    </button>
  )
}
