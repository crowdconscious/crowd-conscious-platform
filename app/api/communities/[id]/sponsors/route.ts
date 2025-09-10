import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  
  // For now, return empty sponsors list since table schema is inconsistent
  // TODO: Fix brand_sponsorships table schema and implement proper sponsor fetching
  return NextResponse.json({ sponsors: [] })
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  
  const { need_id, amount, currency, message } = await request.json()
  if (!need_id || !amount) {
    return NextResponse.json({ error: 'Need ID and amount required' }, { status: 400 })
  }
  
  // Verify the need belongs to this community
  const { data: need, error: needError } = await supabase
    .from('community_needs')
    .select('id, community_id')
    .eq('id', need_id)
    .eq('community_id', id)
    .single()
    
  if (needError || !need) {
    return NextResponse.json({ error: 'Community need not found' }, { status: 404 })
  }
  
  const { data, error } = await supabase
    .from('brand_sponsorships')
    .insert({ 
      community_need_id: need_id, 
      sponsored_amount: amount, 
      currency: currency || 'USD', 
      brand_user_id: user.id,
      message_from_brand: message
    })
    .select('id')
    .single()
    
  if (error) {
    console.error('POST /sponsors error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  
  return NextResponse.json({ id: data?.id })
}


