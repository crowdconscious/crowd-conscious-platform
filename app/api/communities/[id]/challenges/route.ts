import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { id } = await params
  const { data, error } = await supabase
    .from('challenges')
    .select('id, title, deadline')
    .eq('community_id', id)
    .order('created_at', { ascending: false })
  if (error) {
    console.error('GET /challenges error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ challenges: data || [] })
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const { title, description, deadline } = await request.json()
  if (!title) return NextResponse.json({ error: 'Title required' }, { status: 400 })
  const { data, error } = await supabase
    .from('challenges')
    .insert({ community_id: id, title, description, deadline, created_by: user.id })
    .select('id')
    .single()
  if (error) {
    console.error('POST /challenges error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ id: data?.id })
}


