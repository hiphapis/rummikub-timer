'use client'

import { cn } from '@/lib/utils'

interface TimerDisplayProps {
  remainingSeconds: number
  isWarning: boolean
  isExpired: boolean
}

export function TimerDisplay({ remainingSeconds, isWarning, isExpired }: TimerDisplayProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={cn(
          'text-[16rem] font-bold tabular-nums leading-none transition-colors',
          isExpired
            ? 'animate-pulse text-red-500'
            : isWarning
            ? 'text-red-500'
            : 'text-gray-900'
        )}
      >
        {isExpired ? '⏰' : remainingSeconds}
      </div>
      {isExpired && (
        <div className="text-3xl font-bold text-red-500">시간 초과!</div>
      )}
      {isWarning && !isExpired && (
        <div className="text-lg font-semibold text-red-400">서두르세요!</div>
      )}
    </div>
  )
}
