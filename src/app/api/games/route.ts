import { NextResponse } from 'next/server'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'

const CreateGameSchema = z
  .object({
    playerIds: z.array(z.number().int().positive()).min(2).max(4),
    turnOrderIds: z.array(z.number().int().positive()).min(2).max(4),
    winnerId: z.number().int().positive(),
    turnDuration: z.number().int().positive().max(600).default(60),
    playedAt: z.string().datetime().optional(),
  })
  .refine((d) => d.playerIds.includes(d.winnerId), {
    message: 'winnerId must be in playerIds',
    path: ['winnerId'],
  })

export async function GET() {
  try {
    const [{ data: games, error: ge }, { data: allPlayers, error: pe }] = await Promise.all([
      supabase
        .from('Game')
        .select('id, playerIds, winnerId, turnDuration, playedAt')
        .order('playedAt', { ascending: false })
        .limit(10),
      supabase.from('Player').select('id, name'),
    ])

    if (ge) throw ge
    if (pe) throw pe

    const playerMap = new Map((allPlayers ?? []).map((p) => [p.id, p.name]))

    const result = (games ?? []).map((game) => {
      let playerIdArr: number[] = []
      try { playerIdArr = JSON.parse(game.playerIds) } catch { /* skip */ }
      return {
        id: game.id,
        winnerName: playerMap.get(game.winnerId) ?? '알 수 없음',
        participants: playerIdArr.map((id) => playerMap.get(id) ?? '알 수 없음'),
        playedAt: game.playedAt,
        turnDuration: game.turnDuration,
      }
    })

    return NextResponse.json(result)
  } catch (e) {
    return NextResponse.json({ error: '게임 기록 조회 실패' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = CreateGameSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: '잘못된 요청 데이터' }, { status: 400 })
    }

    const { playerIds, turnOrderIds, winnerId, turnDuration, playedAt } = parsed.data

    const { data: game, error } = await supabase
      .from('Game')
      .insert({
        playerIds: JSON.stringify(playerIds),
        turnOrderIds: JSON.stringify(turnOrderIds),
        winnerId,
        turnDuration,
        playedAt: playedAt ?? new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json(game)
  } catch (e) {
    return NextResponse.json({ error: '게임 저장 실패' }, { status: 500 })
  }
}
