import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    const { data: players, error } = await supabase
      .from('Player')
      .select('id, name, avatarUrl')
      .order('id')

    if (error) throw error
    return NextResponse.json(players)
  } catch (e) {
    return NextResponse.json({ error: '플레이어 조회 실패' }, { status: 500 })
  }
}
