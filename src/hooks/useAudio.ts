'use client'

import { useRef, useCallback, useEffect } from 'react'

// AudioContext 전역 싱글톤 (iOS Safari unlock 유지)
let sharedAudioContext: AudioContext | null = null

function getAudioContext(): AudioContext {
  if (!sharedAudioContext) {
    sharedAudioContext = new (
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    )()
  }
  return sharedAudioContext
}

async function ensureAudioContextRunning() {
  const ctx = getAudioContext()
  if (ctx.state === 'suspended') {
    await ctx.resume()
  }
}

export function useAudio() {
  const timeoutBufferRef = useRef<AudioBuffer | null>(null)
  const alarmIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    const loadSound = async () => {
      try {
        const response = await fetch('/sounds/timeout.mp3')
        if (!response.ok) return
        const arrayBuffer = await response.arrayBuffer()
        const ctx = getAudioContext()
        timeoutBufferRef.current = await ctx.decodeAudioData(arrayBuffer)
      } catch {
        // 사운드 파일 없음 — 폴백 비프음 사용
      }
    }
    loadSound()
  }, [])

  // iOS Safari: 첫 터치에서 AudioContext unlock
  const unlock = useCallback(async () => {
    try {
      await ensureAudioContextRunning()
    } catch {
      // ignore
    }
  }, [])

  const playOnce = useCallback(async () => {
    try {
      await ensureAudioContextRunning()
      const ctx = getAudioContext()

      if (timeoutBufferRef.current) {
        const source = ctx.createBufferSource()
        source.buffer = timeoutBufferRef.current
        source.connect(ctx.destination)
        source.start()
      } else {
        // 폴백: 오실레이터로 비프음
        const oscillator = ctx.createOscillator()
        const gainNode = ctx.createGain()
        oscillator.connect(gainNode)
        gainNode.connect(ctx.destination)
        oscillator.frequency.value = 880
        gainNode.gain.setValueAtTime(0.4, ctx.currentTime)
        gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8)
        oscillator.start()
        oscillator.stop(ctx.currentTime + 0.8)
      }
    } catch {
      // ignore
    }
  }, [])

  const stopAlarm = useCallback(() => {
    if (alarmIntervalRef.current !== null) {
      clearInterval(alarmIntervalRef.current)
      alarmIntervalRef.current = null
    }
  }, [])

  const startAlarm = useCallback(() => {
    stopAlarm()
    playOnce()
    alarmIntervalRef.current = setInterval(() => {
      playOnce()
    }, 1200)
  }, [stopAlarm, playOnce])

  // 언마운트 시 정리
  useEffect(() => {
    return stopAlarm
  }, [stopAlarm])

  return { unlock, startAlarm, stopAlarm }
}
