'use client'

import { useRef, useCallback, useEffect } from 'react'

// AudioContext 전역 싱글톤 - iOS는 반드시 user gesture 안에서 생성/resume해야 함
let sharedCtx: AudioContext | null = null
let timeoutBuffer: AudioBuffer | null = null

function getOrCreateCtx(): AudioContext {
  if (!sharedCtx) {
    sharedCtx = new (
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    )()
  }
  return sharedCtx
}

async function loadSoundsIfNeeded(ctx: AudioContext) {
  if (timeoutBuffer) return
  try {
    const res = await fetch('/sounds/timeout.mp3')
    if (!res.ok) return
    const buf = await res.arrayBuffer()
    timeoutBuffer = await ctx.decodeAudioData(buf)
  } catch {
    // 파일 없음 — 오실레이터 폴백 사용
  }
}

function playBeepRaw(freq: number, dur: number, vol = 0.35) {
  const ctx = sharedCtx
  if (!ctx || ctx.state !== 'running') return
  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.frequency.value = freq
    gain.gain.setValueAtTime(vol, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur)
    osc.start()
    osc.stop(ctx.currentTime + dur)
  } catch {
    // ignore
  }
}

export function useAudio() {
  const alarmIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // iOS/iPad: user gesture 안에서 AudioContext 생성 + resume + 사운드 로딩
  const unlock = useCallback(async () => {
    try {
      const ctx = getOrCreateCtx()
      if (ctx.state === 'suspended') {
        await ctx.resume()
      }
      loadSoundsIfNeeded(ctx) // 비동기, 블로킹 없음
    } catch {
      // ignore
    }
  }, [])

  // 짧은 클릭음
  const playClick = useCallback(() => {
    playBeepRaw(800, 0.06, 0.25)
  }, [])

  const playOnce = useCallback(() => {
    const ctx = sharedCtx
    if (!ctx) return
    try {
      if (timeoutBuffer) {
        const src = ctx.createBufferSource()
        src.buffer = timeoutBuffer
        src.connect(ctx.destination)
        src.start()
      } else {
        playBeepRaw(880, 0.8, 0.4)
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
    alarmIntervalRef.current = setInterval(playOnce, 1200)
  }, [stopAlarm, playOnce])

  useEffect(() => () => stopAlarm(), [stopAlarm])

  return { unlock, startAlarm, stopAlarm, playClick }
}
