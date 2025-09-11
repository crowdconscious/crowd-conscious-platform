import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// Create sponsorship
export async function POST(
  request: Request, 
  { params }: { params: Promise<{ id: string; needId: string }> }
) {
  const { id, needId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { 
    amount, 
    currency = 'USD',
    sponsor_name,
    sponsor_email,
    message 
  } = await request.json()

  if (!amount || !sponsor_name || !sponsor_email) {
    return NextResponse.json({ 
      error: 'Missing required fields: amount, sponsor_name, sponsor_email' 
    }, { status: 400 })
  }

  // Verify the need exists and belongs to this community
  const { data: need, error: needError } = await supabase
    .from('community_needs')
    .select('id, funding_goal, current_funding, currency, status')
    .eq('id', needId)
    .eq('community_id', id)
    .single()

  if (needError || !need) {
    return NextResponse.json({ error: 'Community need not found' }, { status: 404 })
  }

  if (need.status === 'funded' || need.status === 'completed' || need.status === 'cancelled') {
    return NextResponse.json({ 
      error: `Cannot sponsor ${need.status} needs` 
    }, { status: 400 })
  }

  // Check if amount would overfund (allow slight overfunding for flexibility)
  const newTotal = Number(need.current_funding) + Number(amount)
  if (newTotal > Number(need.funding_goal) * 1.1) { // Allow 10% overfunding
    return NextResponse.json({ 
      error: `Sponsorship amount would exceed funding goal. Maximum: ${Number(need.funding_goal) - Number(need.current_funding)}` 
    }, { status: 400 })
  }

  // Calculate platform fee (15%)
  const amountInCents = Math.round(Number(amount) * 100);
  const platformFee = Math.round(amountInCents * 0.15);
  const netAmount = amountInCents - platformFee;

  const { data, error } = await supabase
    .from('sponsorships')
    .insert({
      need_id: needId,
      brand_id: user.id,
      community_id: id,
      amount: amountInCents,
      platform_fee: platformFee,
      net_amount: netAmount,
      currency,
      payment_status: 'pending'
    })
    .select('id')
    .single()

  if (error) {
    console.error('POST /sponsor error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ 
    id: data?.id,
    message: 'Sponsorship request submitted successfully! The community will review your proposal.'
  })
}

// Get sponsorships for a need
export async function GET(
  _req: Request, 
  { params }: { params: Promise<{ id: string; needId: string }> }
) {
  const supabase = await createClient()
  const { id, needId } = await params

  const { data: sponsorships, error } = await supabase
    .from('sponsorships')
    .select(`
      id, amount, platform_fee, net_amount, currency, payment_status, 
      created_at, completed_at,
      profiles!sponsorships_brand_id_fkey(full_name, user_type)
    `)
    .eq('need_id', needId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('GET /sponsor error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ sponsorships: sponsorships || [] })
}
