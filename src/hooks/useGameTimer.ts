'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useGameStore } from '@/store/gameStore'

export function useGameTimer(onExpire: () => void) {
  const status = useGameStore((s) => s.status)
  const turnStartedAt = useGameStore((s) => s.turnStartedAt)
  const turnDuration = useGameStore((s) => s.turnDuration)
  const expireTimer = useGameStore((s) => s.expireTimer)

  const [remainingMs, setRemainingMs] = useState(turnDuration * 1000)
  const hasExpiredRef = useRef(false)
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire

  const recalculate = useCallback(() => {
    if (!turnStartedAt) {
      setRemainingMs(turnDuration * 1000)
      return
    }
    const elapsed = Date.now() - turnStartedAt
    const remaining = Math.max(0, turnDuration * 1000 - elapsed)
    setRemainingMs(remaining)

    if (remaining <= 0 && !hasExpiredRef.current) {
      hasExpiredRef.current = true
      expireTimer()
      onExpireRef.current()
    }
  }, [turnStartedAt, turnDuration, expireTimer])

  // 턴이 바뀌면 expired 플래그 리셋
  useEffect(() => {
    hasExpiredRef.current = false
    recalculate()
  }, [turnStartedAt]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (status !== 'running') return

    const interval = setInterval(recalculate, 250)

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        recalculate()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [status, recalculate])

  const remainingSeconds = Math.ceil(remainingMs / 1000)
  return {
    remainingMs,
    remainingSeconds,
    isWarning: remainingSeconds <= 10 && remainingSeconds > 0,
    isExpired: status === 'expired',
  }
}
