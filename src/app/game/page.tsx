'use client'

import { useEffect, useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useGameStore } from '@/store/gameStore'
import { useGameTimer } from '@/hooks/useGameTimer'
import { useAudio } from '@/hooks/useAudio'
import { TurnControls } from '@/components/game/TurnControls'
import { WinnerModal } from '@/components/game/WinnerModal'
import type { Player } from '@/types'

export default function GamePage() {
  const router = useRouter()
  const status = useGameStore((s) => s.status)
  const turnOrder = useGameStore((s) => s.turnOrder)
  const selectedPlayerIds = useGameStore((s) => s.selectedPlayerIds)
  const currentTurnIndex = useGameStore((s) => s.currentTurnIndex)
  const endGame = useGameStore((s) => s.endGame)
  const { unlock, startAlarm, stopAlarm, playClick } = useAudio()
  const [players, setPlayers] = useState<Player[]>([])
  const [showWinnerModal, setShowWinnerModal] = useState(false)

  useEffect(() => {
    if (selectedPlayerIds.length === 0) {
      router.replace('/')
    }
  }, [selectedPlayerIds, router])

  useEffect(() => {
    fetch('/api/players')
      .then((r) => r.json())
      .then(setPlayers)
      .catch(console.error)
  }, [])

  const handleExpire = useCallback(() => {
    startAlarm()
  }, [startAlarm])

  const handleWarningBeep = useCallback(() => {
    playClick()
  }, [playClick])

  const { remainingMs, remainingSeconds, isWarning, isExpired } = useGameTimer(handleExpire, handleWarningBeep)

  useEffect(() => {
    if (status === 'running' || status === 'ready' || status === 'paused' || status === 'ended') {
      stopAlarm()
    }
  }, [status, stopAlarm])

  useEffect(() => {
    const handleFirstInteraction = () => {
      unlock()
      window.removeEventListener('touchstart', handleFirstInteraction)
      window.removeEventListener('click', handleFirstInteraction)
    }
    window.addEventListener('touchstart', handleFirstInteraction)
    window.addEventListener('click', handleFirstInteraction)
    return () => {
      window.removeEventListener('touchstart', handleFirstInteraction)
      window.removeEventListener('click', handleFirstInteraction)
    }
  }, [unlock])

  useEffect(() => {
    if (status === 'ended') setShowWinnerModal(true)
  }, [status])

  if (selectedPlayerIds.length === 0) return null

  const currentPlayerId = turnOrder[currentTurnIndex]
  const gamePlayers = players.filter((p) => selectedPlayerIds.includes(p.id))
  const orderedPlayers = turnOrder
    .map((id) => players.find((p) => p.id === id))
    .filter(Boolean) as Player[]

  function handleEndGame() {
    endGame()
    setShowWinnerModal(true)
  }

  function handleCancelModal() {
    setShowWinnerModal(false)
    if (status === 'ended') {
      useGameStore.setState((s) => ({ ...s, status: 'ready' }))
    }
  }

  return (
    <main className="relative flex h-dvh flex-col bg-[#0d0d14] px-4 pt-4 pb-3 overflow-hidden overscroll-none">
      {/* 게임 종료 버튼 - 화면 우상단 고정 */}
      <button
        onClick={handleEndGame}
        className="absolute top-4 right-4 z-20 rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-red-900/40 transition-all hover:bg-red-600 active:scale-95"
      >
        게임 종료
      </button>

      {/* 메인: 타이머 (플레이어 정보 포함) */}
      <TurnControls
        remainingMs={remainingMs}
        remainingSeconds={remainingSeconds}
        isWarning={isWarning}
        isExpired={isExpired}
        onEndGame={handleEndGame}
        players={orderedPlayers}
        currentPlayerId={currentPlayerId}
      />

      {showWinnerModal && gamePlayers.length > 0 && (
        <WinnerModal players={gamePlayers} onCancel={handleCancelModal} />
      )}
    </main>
  )
}
