export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { poll_id, option } = await request.json()
  if (!poll_id || option == null) return NextResponse.json({ error: 'poll_id and option required' }, { status: 400 })

  // Upsert one vote per user per poll (requires update policy)
  const { error } = await supabase
    .from('poll_votes')
    .upsert({ poll_id, user_id: user.id, option_index: option }, { onConflict: 'poll_id,user_id' })

  if (error) {
    console.error('POST /vote error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Return fresh aggregate for this poll to avoid stale caching
  const { data: agg, error: aggErr } = await supabase
    .from('poll_votes')
    .select('option_index')
    .eq('poll_id', poll_id)
  if (aggErr) return NextResponse.json({ ok: true })

  const counts: Record<number, number> = {}
  for (const v of agg || []) {
    const idx = Number((v as any).option_index)
    counts[idx] = (counts[idx] || 0) + 1
  }
  return NextResponse.json({ ok: true, counts, userChoice: option })
}


