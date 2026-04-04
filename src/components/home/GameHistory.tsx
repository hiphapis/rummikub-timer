'use client'

interface GameRecord {
  id: number
  winnerName: string
  participants: string[]
  playedAt: string
}

interface GameHistoryProps {
  games: GameRecord[]
}

export function GameHistory({ games }: GameHistoryProps) {
  if (games.length === 0) return null

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold tracking-tight text-gray-900">최근 게임</h2>
      <div className="flex flex-col gap-1">
        {games.slice(0, 5).map((game) => (
          <div
            key={game.id}
            className="flex items-center justify-between rounded-lg px-3 py-2.5 transition-colors hover:bg-gray-50"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm">🏆</span>
              <span className="text-sm font-semibold text-gray-800">{game.winnerName}</span>
              <span className="text-xs text-gray-400">
                {game.participants.join(' · ')}
              </span>
            </div>
            <span className="shrink-0 text-xs text-gray-300">
              {new Date(game.playedAt).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' })}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
