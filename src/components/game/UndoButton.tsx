'use client'

import { useGameStore } from '@/store/gameStore'
import { useAudio } from '@/hooks/useAudio'
import { cn } from '@/lib/utils'

export function UndoButton() {
  const { undoSnapshot, undoTurn } = useGameStore()
  const { playClick } = useAudio()
  const canUndo = undoSnapshot !== null

  function handleClick() {
    if (!canUndo) return
    playClick()
    undoTurn()
  }

  return (
    <button
      onClick={handleClick}
      disabled={!canUndo}
      className={cn(
        'rounded-xl px-4 py-2 text-xs font-medium transition-all',
        canUndo
          ? 'text-amber-400/80 hover:bg-white/5 hover:text-amber-400 active:scale-95'
          : 'cursor-not-allowed text-white/15'
      )}
    >
      ↩ 되돌리기
    </button>
  )
}
