'use client'

import { useRef, useCallback, useEffect } from 'react'

// iOS/iPad: HTMLAudioElement 사용 (Web Audio API 오실레이터보다 안정적)
// 각 사운드마다 풀(pool)을 만들어 연속 재생 지원
const POOL_SIZE = 4

function createPool(src: string): HTMLAudioElement[] {
  if (typeof window === 'undefined') return []
  return Array.from({ length: POOL_SIZE }, () => {
    const a = new Audio(src)
    a.preload = 'auto'
    return a
  })
}

let clickPool: HTMLAudioElement[] = []
let timeoutPool: HTMLAudioElement[] = []
let clickIdx = 0
let timeoutIdx = 0
let unlocked = false

function initPools() {
  if (clickPool.length > 0) return
  clickPool = createPool('/sounds/click.wav')
  timeoutPool = createPool('/sounds/timeout.wav')
}

// iOS: 첫 user gesture에서 모든 오디오 원소를 play→pause로 unlock
async function unlockAll() {
  if (unlocked) return
  unlocked = true
  initPools()
  const all = [...clickPool, ...timeoutPool]
  await Promise.all(
    all.map((a) =>
      a.play().then(() => {
        a.pause()
        a.currentTime = 0
      }).catch(() => {})
    )
  )
}

function playFromPool(pool: HTMLAudioElement[], indexRef: { current: number }) {
  if (pool.length === 0) return
  const audio = pool[indexRef.current % pool.length]
  indexRef.current = (indexRef.current + 1) % pool.length
  audio.currentTime = 0
  audio.play().catch(() => {})
}

export function useAudio() {
  const alarmIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const clickIdxRef = useRef(0)
  const timeoutIdxRef = useRef(0)

  useEffect(() => {
    initPools()
  }, [])

  const unlock = useCallback(async () => {
    await unlockAll()
  }, [])

  const playClick = useCallback(() => {
    playFromPool(clickPool, clickIdxRef)
  }, [])

  const playOnce = useCallback(() => {
    playFromPool(timeoutPool, timeoutIdxRef)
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
