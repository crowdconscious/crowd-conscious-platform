export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('polls')
    .select('id, question, options, created_at')
    .eq('community_id', id)
    .order('created_at', { ascending: false })
  if (error) {
    console.error('GET /polls error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ polls: data || [] })
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { question, options } = await request.json()
  if (!question) return NextResponse.json({ error: 'Question required' }, { status: 400 })
  const { data, error } = await supabase
    .from('polls')
    .insert({ community_id: id, question, created_by: user.id, options })
    .select('id')
    .single()
  if (error) {
    console.error('POST /polls error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ id: data?.id })
}


