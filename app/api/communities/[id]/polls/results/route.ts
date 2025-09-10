export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  // Load polls for this community to get IDs
  const { data: polls, error: pollsError } = await supabase
    .from('polls')
    .select('id')
    .eq('community_id', id)

  if (pollsError) {
    console.error('GET /polls/results pollsError:', pollsError)
    return NextResponse.json({ error: pollsError.message }, { status: 500 })
  }

  const pollIds = (polls || []).map((p) => p.id)
  if (pollIds.length === 0) {
    return NextResponse.json({ results: {}, userVotes: {} })
  }

  // Fetch votes for those polls
  const { data: votes, error: votesError } = await supabase
    .from('poll_votes')
    .select('poll_id, option_index, user_id')
    .in('poll_id', pollIds)

  if (votesError) {
    console.error('GET /polls/results votesError:', votesError)
    return NextResponse.json({ error: votesError.message }, { status: 500 })
  }

  // Aggregate counts per poll/option
  const results: Record<string, Record<number, number>> = {}
  const userVotes: Record<string, number> = {}

  const { data: userData } = await supabase.auth.getUser()
  const currentUserId = userData?.user?.id || null

  for (const v of votes || []) {
    const pid = v.poll_id as string
    const idx = Number(v.option_index)
    if (!results[pid]) results[pid] = {}
    results[pid][idx] = (results[pid][idx] || 0) + 1
    if (currentUserId && v.user_id === currentUserId) {
      userVotes[pid] = idx
    }
  }

  return NextResponse.json({ results, userVotes })
}


