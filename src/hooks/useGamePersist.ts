'use client'

import { useState, useCallback } from 'react'
import { useGameStore } from '@/store/gameStore'

interface SaveGameData {
  playerIds: number[]
  turnOrderIds: number[]
  winnerId: number
  turnDuration: number
}

export function useGamePersist() {
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const resetGame = useGameStore((s) => s.resetGame)

  const saveGame = useCallback(
    async (data: SaveGameData, onSuccess: () => void, { reset = true } = {}) => {
      setIsSaving(true)
      setError(null)
      try {
        const response = await fetch('/api/games', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, playedAt: new Date().toISOString() }),
        })
        if (!response.ok) {
          const err = await response.json()
          throw new Error(err.error ?? '저장 실패')
        }
        if (reset) resetGame()
        onSuccess()
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : '저장 중 오류가 발생했습니다.')
      } finally {
        setIsSaving(false)
      }
    },
    [resetGame]
  )

  return { saveGame, isSaving, error }
}
