'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useGameStore } from '@/store/gameStore'

export function useGameTimer(onExpire: () => void, onWarningBeep?: () => void) {
  const status = useGameStore((s) => s.status)
  const turnStartedAt = useGameStore((s) => s.turnStartedAt)
  const turnDuration = useGameStore((s) => s.turnDuration)
  const pausedElapsedMs = useGameStore((s) => s.pausedElapsedMs)
  const expireTimer = useGameStore((s) => s.expireTimer)

  const [remainingMs, setRemainingMs] = useState(turnDuration * 1000)
  const hasExpiredRef = useRef(false)
  const lastBeepSecondRef = useRef<number | null>(null)
  const onExpireRef = useRef(onExpire)
  const onWarningBeepRef = useRef(onWarningBeep)
  onExpireRef.current = onExpire
  onWarningBeepRef.current = onWarningBeep

  const recalculate = useCallback(() => {
    if (!turnStartedAt) {
      setRemainingMs(turnDuration * 1000)
      return
    }
    const elapsed = Date.now() - turnStartedAt
    const remaining = Math.max(0, turnDuration * 1000 - elapsed)
    setRemainingMs(remaining)

    const seconds = Math.ceil(remaining / 1000)

    // 10초 이하 구간: 초가 바뀔 때마다 비프음
    if (seconds <= 10 && seconds > 0 && seconds !== lastBeepSecondRef.current) {
      lastBeepSecondRef.current = seconds
      onWarningBeepRef.current?.()
    }

    if (remaining <= 0 && !hasExpiredRef.current) {
      hasExpiredRef.current = true
      expireTimer()
      onExpireRef.current()
    }
  }, [turnStartedAt, turnDuration, expireTimer])

  // 턴이 바뀌면 플래그 리셋
  useEffect(() => {
    hasExpiredRef.current = false
    lastBeepSecondRef.current = null
    recalculate()
  }, [turnStartedAt]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (status !== 'running') return

    const interval = setInterval(recalculate, 250)

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') recalculate()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [status, recalculate])

  // 일시정지 중: 남은 시간을 pausedElapsedMs 기준으로 고정 표시
  const displayMs =
    status === 'paused' && pausedElapsedMs !== null
      ? Math.max(0, turnDuration * 1000 - pausedElapsedMs)
      : remainingMs

  const remainingSeconds = Math.ceil(displayMs / 1000)
  return {
    remainingMs: displayMs,
    remainingSeconds,
    isWarning: remainingSeconds <= 10 && remainingSeconds > 0,
    isExpired: status === 'expired',
  }
}
