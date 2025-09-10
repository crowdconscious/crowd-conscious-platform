import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params
  const { data, error } = await supabase
    .from('events')
    .select('id, title, starts_at, location')
    .eq('community_id', id)
    .order('starts_at', { ascending: true })
  if (error) {
    console.error('GET /events error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ events: data || [] })
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const { title, starts_at, location } = await request.json()
  if (!title || !starts_at) return NextResponse.json({ error: 'Title and date required' }, { status: 400 })
  const { data, error } = await supabase
    .from('events')
    .insert({ community_id: id, title, starts_at, location, created_by: user.id })
    .select('id')
    .single()
  if (error) {
    console.error('POST /events error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ id: data?.id })
}


