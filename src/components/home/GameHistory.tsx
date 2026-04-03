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
  if (games.length === 0) {
    return null
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-xl font-bold text-gray-800">최근 게임</h2>
      <div className="flex flex-col gap-2">
        {games.slice(0, 5).map((game) => (
          <div
            key={game.id}
            className="flex items-center justify-between rounded-xl border border-gray-200 bg-white px-4 py-3"
          >
            <div className="flex items-center gap-2">
              <span className="text-yellow-500">🏆</span>
              <span className="font-semibold text-gray-800">{game.winnerName}</span>
              <span className="text-sm text-gray-500">
                ({game.participants.join(', ')})
              </span>
            </div>
            <span className="text-xs text-gray-400">
              {new Date(game.playedAt).toLocaleDateString('ko-KR')}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
