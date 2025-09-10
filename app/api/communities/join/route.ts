import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { communityId, membershipType } = await request.json()
    if (!communityId) return NextResponse.json({ error: 'Missing communityId' }, { status: 400 })

    // Resolve final UUID id even if a numeric legacy id is passed
    const isUuid = typeof communityId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(communityId)
    let cid: string | null = null

    if (isUuid) {
      cid = communityId
    } else {
      const n = Number(communityId)
      if (Number.isNaN(n)) {
        return NextResponse.json({ error: 'Invalid community id' }, { status: 400 })
      }
      // Map legacy integer id to new UUID via communities.old_id_int
      const { data: row, error: mapError } = await supabase
        .from('communities')
        .select('id')
        .eq('old_id_int', n)
        .single()
      if (mapError || !row) {
        return NextResponse.json({ error: 'Community not found' }, { status: 404 })
      }
      cid = row.id as unknown as string
    }

    if (membershipType === 'open') {
      const { error } = await supabase.from('community_members').insert({
        community_id: cid as string,
        user_id: user.id,
        role: 'member',
        voting_power: 1,
        contributions_count: 0,
        joined_at: new Date().toISOString()
      })
      if (error) {
        // Unique violation (already a member) → treat as success
        if ((error as any).code === '23505') {
          return NextResponse.json({ ok: true, alreadyMember: true })
        }
        return NextResponse.json({ error: error.message }, { status: 403 })
      }
      return NextResponse.json({ ok: true })
    }

    // TODO: handle application workflow later
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Join failed' }, { status: 500 })
  }
}


