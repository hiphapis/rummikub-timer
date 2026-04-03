'use client'

import { useEffect, useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useGameStore } from '@/store/gameStore'
import { useGameTimer } from '@/hooks/useGameTimer'
import { useAudio } from '@/hooks/useAudio'
import { PlayerTurnCard } from '@/components/game/PlayerTurnCard'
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
  const { unlock, startAlarm, stopAlarm } = useAudio()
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

  const { remainingMs, remainingSeconds, isWarning, isExpired } = useGameTimer(handleExpire)

  // 턴 넘어가거나 게임 종료 시 알람 정지
  useEffect(() => {
    if (status === 'running' || status === 'ended') {
      stopAlarm()
    }
  }, [status, stopAlarm])

  useEffect(() => {
    const handleFirstTouch = () => {
      unlock()
      window.removeEventListener('touchstart', handleFirstTouch)
    }
    window.addEventListener('touchstart', handleFirstTouch)
    return () => window.removeEventListener('touchstart', handleFirstTouch)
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
    useGameStore.setState((s) => ({ ...s, status: 'running' }))
  }

  return (
    <main className="flex h-screen flex-col gap-4 bg-gray-50 p-4">
      {/* 상단: 플레이어 현황 (compact) */}
      {orderedPlayers.length > 0 && (
        <PlayerTurnCard players={orderedPlayers} currentPlayerId={currentPlayerId} />
      )}

      {/* 메인: 카운터 버튼 + 보조 버튼 */}
      <TurnControls
        remainingMs={remainingMs}
        remainingSeconds={remainingSeconds}
        isWarning={isWarning}
        isExpired={isExpired}
        onEndGame={handleEndGame}
      />

      {showWinnerModal && gamePlayers.length > 0 && (
        <WinnerModal players={gamePlayers} onCancel={handleCancelModal} />
      )}
    </main>
  )
}
