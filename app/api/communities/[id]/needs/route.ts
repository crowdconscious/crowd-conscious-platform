import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// Get community needs
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: needs, error } = await supabase
    .from('community_needs')
    .select(`
      id, title, description, funding_goal, current_funding, currency,
      core_values, impact_metrics, status, urgency_level, deadline,
      location_specific, created_at, validated_at, funded_at, created_by
    `)
    .eq('community_id', id)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('GET /needs error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Format needs data
  const formattedNeeds = (needs || []).map(need => ({
    id: need.id,
    title: need.title,
    description: need.description,
    funding_goal: need.funding_goal,
    current_funding: need.current_funding,
    currency: need.currency,
    core_values: need.core_values,
    impact_metrics: need.impact_metrics,
    status: need.status,
    urgency_level: need.urgency_level,
    deadline: need.deadline,
    location_specific: need.location_specific,
    created_at: need.created_at,
    validated_at: need.validated_at,
    funded_at: need.funded_at,
    funding_percentage: need.funding_goal > 0 ? Math.round((need.current_funding / need.funding_goal) * 100) : 0,
    created_by_name: 'Community Member' // Simplified for now
  }))

  return NextResponse.json({ needs: formattedNeeds })
}

// Create new community need
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { 
    title, 
    description, 
    funding_goal, 
    currency = 'USD',
    core_values,
    impact_metrics,
    urgency_level = 'medium',
    deadline,
    location_specific
  } = await request.json()

  if (!title || !description || !funding_goal || !core_values?.length) {
    return NextResponse.json({ 
      error: 'Missing required fields: title, description, funding_goal, core_values' 
    }, { status: 400 })
  }

  // Validate core values are from the allowed set
  const validCoreValues = ['clean_air', 'clean_water', 'safe_cities', 'zero_waste', 'fair_trade']
  const invalidValues = core_values.filter((v: string) => !validCoreValues.includes(v))
  if (invalidValues.length > 0) {
    return NextResponse.json({ 
      error: `Invalid core values: ${invalidValues.join(', ')}` 
    }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('community_needs')
    .insert({
      community_id: id,
      title,
      description,
      funding_goal: Number(funding_goal),
      currency,
      core_values,
      impact_metrics: impact_metrics || {},
      urgency_level,
      deadline: deadline || null,
      location_specific: location_specific || null,
      created_by: user.id
    })
    .select('id')
    .single()

  if (error) {
    console.error('POST /needs error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ id: data?.id })
}
