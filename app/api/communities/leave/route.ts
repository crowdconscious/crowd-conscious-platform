import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { communityId } = await request.json()
    if (!communityId) return NextResponse.json({ error: 'Missing communityId' }, { status: 400 })

    const isUuid = typeof communityId === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(communityId)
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
    if (!cid) return NextResponse.json({ error: 'Community not found' }, { status: 404 })

    const { error } = await supabase
      .from('community_members')
      .delete()
      .eq('community_id', cid)
      .eq('user_id', user.id)

    if (error) return NextResponse.json({ error: error.message }, { status: 403 })
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Leave failed' }, { status: 500 })
  }
}




