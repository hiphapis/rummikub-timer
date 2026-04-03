'use client'

import { useGameStore } from '@/store/gameStore'
import { UndoButton } from './UndoButton'

interface TurnControlsProps {
  remainingMs: number
  remainingSeconds: number
  isWarning: boolean
  isExpired: boolean
  onEndGame: () => void
}

const SIZE = 280
const STROKE = 18
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function TurnControls({ remainingMs, remainingSeconds, isWarning, isExpired, onEndGame }: TurnControlsProps) {
  const nextTurn = useGameStore((s) => s.nextTurn)
  const turnDuration = useGameStore((s) => s.turnDuration)

  const progress = turnDuration > 0
    ? Math.max(0, Math.min(1, remainingMs / (turnDuration * 1000)))
    : 0
  const dashOffset = CIRCUMFERENCE * (1 - progress)

  // 초록(120°) → 빨강(0°)
  const hue = Math.round(progress * 120)
  const arcColor = isExpired ? '#ef4444' : `hsl(${hue}, 80%, 42%)`

  const flashStyle = (isWarning && !isExpired) || isExpired
    ? { animation: `timerFlash ${isExpired ? '0.4s' : '0.6s'} ease-in-out infinite` }
    : {}

  return (
    <div className="flex w-full flex-1 flex-col items-center justify-center gap-6">
      {/* 원형 타이머 버튼 */}
      <button
        onClick={nextTurn}
        className="relative flex items-center justify-center focus:outline-none active:scale-95 transition-transform"
        style={flashStyle}
      >
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          style={{ width: 'min(58vmin, 300px)', height: 'min(58vmin, 300px)' }}
        >
          {/* 트랙 */}
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="#e5e7eb"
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
        <div className="absolute flex items-center justify-center">
          <span
            className="font-bold tabular-nums leading-none select-none"
            style={{ fontSize: 'min(18vmin, 96px)', color: arcColor }}
          >
            {isExpired ? '⏰' : remainingSeconds}
          </span>
        </div>
      </button>

      {/* 보조 버튼 행 */}
      <div className="flex w-full items-center justify-between gap-3 px-4">
        <UndoButton />
        <button
          onClick={onEndGame}
          className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-gray-600 transition-all hover:border-red-300 hover:text-red-500"
        >
          게임 종료
        </button>
      </div>
    </div>
  )
}
