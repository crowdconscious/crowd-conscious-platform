import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  try {
    const { communityId, fileName, contentType } = await request.json()
    if (!communityId || !fileName) {
      return NextResponse.json({ error: 'Missing params' }, { status: 400 })
    }
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Optionally: validate membership before allowing upload in future
    const bucket = 'community-media'
    const path = `${communityId}/${fileName}`

    // We could return a signed URL for direct upload with S3-like flow in future.
    // For Supabase Storage, client upload with RLS works; keeping this for parity/extension.
    return NextResponse.json({ bucket, path, contentType: contentType || 'application/octet-stream' })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Failed' }, { status: 500 })
  }
}




