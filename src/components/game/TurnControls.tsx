'use client'

import { useGameStore } from '@/store/gameStore'
import { useAudio } from '@/hooks/useAudio'
import { UndoButton } from './UndoButton'
import { Avatar } from './PlayerTurnCard'
import { cn } from '@/lib/utils'
import type { Player } from '@/types'

interface TurnControlsProps {
  remainingMs: number
  remainingSeconds: number
  isWarning: boolean
  isExpired: boolean
  onEndGame: () => void
  players: Player[]
  currentPlayerId: number
}

const SIZE = 280
const STROKE = 16
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function TurnControls({
  remainingMs,
  remainingSeconds,
  isWarning,
  isExpired,
  onEndGame,
  players,
  currentPlayerId,
}: TurnControlsProps) {
  const nextTurn = useGameStore((s) => s.nextTurn)
  const beginTurn = useGameStore((s) => s.beginTurn)
  const status = useGameStore((s) => s.status)
  const turnDuration = useGameStore((s) => s.turnDuration)
  const { playClick } = useAudio()

  const isReady = status === 'ready'

  const progress =
    turnDuration > 0 && !isReady
      ? Math.max(0, Math.min(1, remainingMs / (turnDuration * 1000)))
      : 1
  const dashOffset = CIRCUMFERENCE * (1 - progress)

  const hue = Math.round(progress * 120)
  const arcColor = isExpired ? '#f87171' : isReady ? '#60a5fa' : `hsl(${hue}, 80%, 58%)`
  const trackColor = 'rgba(255,255,255,0.07)'

  const flashStyle =
    (isWarning && !isExpired) || isExpired
      ? { animation: `timerFlash ${isExpired ? '0.4s' : '0.6s'} ease-in-out infinite` }
      : {}

  const currentPlayer = players.find((p) => p.id === currentPlayerId)

  function handleClick() {
    playClick()
    if (isReady) {
      beginTurn()
    } else {
      nextTurn()
    }
  }

  return (
    <div className="relative flex w-full flex-1 flex-col">
      {/* 원형 타이머 버튼 */}
      <button
        onClick={handleClick}
        className="relative flex flex-1 w-full items-center justify-center focus:outline-none active:scale-[0.98] transition-transform"
        style={flashStyle}
      >
        <div
          className="relative"
          style={{
            width: 'min(calc(100vw - 2rem), calc(100dvh - 80px))',
            height: 'min(calc(100vw - 2rem), calc(100dvh - 80px))',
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

          {/* 원 안 내용 */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-8">
            {/* 플레이어 칩 목록 */}
            {players.length > 0 && (
              <div className="flex flex-wrap justify-center gap-2">
                {players.map((player) => (
                  <div
                    key={player.id}
                    className={cn(
                      'rounded-full px-4 py-1.5 font-semibold transition-all',
                      player.id === currentPlayerId
                        ? 'bg-white text-gray-900'
                        : 'bg-white/15 text-white/40'
                    )}
                    style={{ fontSize: 'min(6vw, 26px)' }}
                  >
                    {player.name}
                  </div>
                ))}
              </div>
            )}

            {/* 현재 플레이어 아바타 + 이름 */}
            {currentPlayer && (
              <div className="flex flex-col items-center gap-1.5">
                <Avatar player={currentPlayer} size="lg" />
                <div
                  className="font-bold text-white text-center leading-tight"
                  style={{ fontSize: 'min(13vw, 62px)' }}
                >
                  {currentPlayer.name}
                </div>
              </div>
            )}

            {/* 타이머 or 시작 */}
            {isReady ? (
              <div
                className="font-bold select-none"
                style={{ fontSize: 'min(19vmin, 128px)', color: arcColor }}
              >
                시작
              </div>
            ) : (
              <span
                className="font-bold tabular-nums leading-none select-none"
                style={{ fontSize: 'min(19vmin, 128px)', color: arcColor }}
              >
                {isExpired ? '⏰' : remainingSeconds}
              </span>
            )}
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
