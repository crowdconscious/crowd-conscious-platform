import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const communityId = url.searchParams.get('communityId')
    if (!communityId) return NextResponse.json({ error: 'Missing communityId' }, { status: 400 })

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ status: 'unauthenticated', isMember: false })

    // Accept either UUID or legacy numeric id; map numeric via old_id_int
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(communityId)
    let cid: string | null = null
    if (isUuid) {
      cid = communityId
    } else {
      const n = Number(communityId)
      if (!Number.isNaN(n)) {
        const { data: row } = await supabase.from('communities').select('id').eq('old_id_int', n).single()
        cid = row?.id ?? null
      }
    }
    if (!cid) return NextResponse.json({ status: 'not_member', isMember: false })

    const { data } = await supabase
      .from('community_members')
      .select('id, role, voting_power, contributions_count, joined_at')
      .eq('community_id', cid)
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle()

    if (data) {
      return NextResponse.json({ 
        status: 'member', 
        isMember: true,
        role: data.role,
        voting_power: data.voting_power,
        contributions_count: data.contributions_count,
        joined_at: data.joined_at
      })
    }
    return NextResponse.json({ status: 'not_member', isMember: false })
  } catch (e: any) {
    return NextResponse.json({ status: 'not_member', isMember: false })
  }
}


