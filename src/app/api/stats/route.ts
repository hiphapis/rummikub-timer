import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import type { StatsEntry } from '@/types'

export async function GET() {
  try {
    const [{ data: players, error: pe }, { data: games, error: ge }] = await Promise.all([
      supabase.from('Player').select('id, name').order('id'),
      supabase.from('Game').select('id, playerIds, winnerId'),
    ])

    if (pe) throw pe
    if (ge) throw ge

    const statsMap = new Map<number, { wins: number; participations: number }>(
      (players ?? []).map((p) => [p.id, { wins: 0, participations: 0 }])
    )

    for (const game of games ?? []) {
      const playerIdArr: number[] = JSON.parse(game.playerIds)
      for (const pid of playerIdArr) {
        const entry = statsMap.get(pid)
        if (entry) entry.participations++
      }
      const winnerEntry = statsMap.get(game.winnerId)
      if (winnerEntry) winnerEntry.wins++
    }

    const stats: StatsEntry[] = (players ?? []).map((p) => {
      const entry = statsMap.get(p.id) ?? { wins: 0, participations: 0 }
      return {
        playerId: p.id,
        name: p.name,
        wins: entry.wins,
        participations: entry.participations,
        winRate: entry.participations > 0 ? entry.wins / entry.participations : 0,
      }
    })

    return NextResponse.json(stats)
  } catch (e) {
    return NextResponse.json({ error: '통계 조회 실패' }, { status: 500 })
  }
}
