'use client'

import { useGameStore } from '@/store/gameStore'
import { UndoButton } from './UndoButton'

interface TurnControlsProps {
  remainingMs: number
  remainingSeconds: number
  isWarning: boolean
  isExpired: boolean
  onEndGame: () => void // kept for prop compatibility
}

const SIZE = 280
const STROKE = 16
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function TurnControls({ remainingMs, remainingSeconds, isWarning, isExpired, onEndGame }: TurnControlsProps) {
  const nextTurn = useGameStore((s) => s.nextTurn)
  const turnDuration = useGameStore((s) => s.turnDuration)

  const progress = turnDuration > 0
    ? Math.max(0, Math.min(1, remainingMs / (turnDuration * 1000)))
    : 0
  const dashOffset = CIRCUMFERENCE * (1 - progress)

  const hue = Math.round(progress * 120)
  const arcColor = isExpired ? '#f87171' : `hsl(${hue}, 80%, 58%)`
  const trackColor = 'rgba(255,255,255,0.07)'

  const flashStyle = (isWarning && !isExpired) || isExpired
    ? { animation: `timerFlash ${isExpired ? '0.4s' : '0.6s'} ease-in-out infinite` }
    : {}

  return (
    <div className="relative flex w-full flex-1 flex-col">
      {/* 원형 타이머 버튼 */}
      <button
        onClick={nextTurn}
        className="relative flex flex-1 w-full items-center justify-center focus:outline-none active:scale-[0.98] transition-transform"
        style={flashStyle}
      >
        <div
          className="relative"
          style={{
            width: 'min(calc(100vw - 2rem), calc(100dvh - 180px))',
            height: 'min(calc(100vw - 2rem), calc(100dvh - 180px))',
          }}
        >
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full h-full">
            {/* 트랙 */}
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={trackColor}
              strokeWidth={STROKE}
            />
            {/* 진행 호 */}
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              stroke={arcColor}
              strokeWidth={STROKE}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
              style={{ transition: 'stroke-dashoffset 0.25s linear, stroke 0.6s linear' }}
            />
          </svg>

          {/* 중앙 숫자 */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className="font-bold tabular-nums leading-none select-none"
              style={{ fontSize: 'min(36vmin, 220px)', color: arcColor }}
            >
              {isExpired ? '⏰' : remainingSeconds}
            </span>
          </div>
        </div>
      </button>

      {/* 하단 보조 */}
      <div className="flex w-full items-center px-2 pb-1">
        <UndoButton />
      </div>
    </div>
  )
}
