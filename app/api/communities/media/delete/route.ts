import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const { communityId, name } = await request.json()
    if (!communityId || !name) {
      return NextResponse.json({ error: 'Missing params' }, { status: 400 })
    }
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Basic membership check: user must be a member to delete
    const { data: membership, error: memErr } = await supabase
      .from('community_members')
      .select('id')
      .eq('community_id', communityId)
      .eq('user_id', user.id)
      .single()

    if (memErr && memErr.code !== 'PGRST116') {
      return NextResponse.json({ error: memErr.message }, { status: 500 })
    }
    if (!membership) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const bucket = 'community-media'
    const path = `${communityId}/${name}`
    const { error } = await supabase.storage.from(bucket).remove([path])
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed' }, { status: 500 })
  }
}




