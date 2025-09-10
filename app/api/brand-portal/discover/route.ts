import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// Get sponsorship opportunities for brands
export async function GET(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  
  const coreValue = searchParams.get('core_value')
  const urgency = searchParams.get('urgency')
  const minAmount = searchParams.get('min_amount')
  const maxAmount = searchParams.get('max_amount')
  const sortBy = searchParams.get('sort_by') || 'newest'

  try {
    let query = supabase
      .from('community_needs')
      .select(`
        id, title, description, required_amount, total_raised, currency,
        core_values_alignment, priority_level, deadline_date, created_at,
        communities!community_id(id, name, description, member_count),
        users!created_by_user_id(first_name, last_name)
      `)
      .eq('is_active', true)
      .eq('is_fulfilled', false)
      .in('status', ['proposed', 'validated', 'active'])

    // Apply filters
    if (coreValue) {
      query = query.contains('core_values_alignment', [coreValue])
    }
    
    if (urgency) {
      const urgencyLevel = urgency === 'high' ? [4, 5] : urgency === 'medium' ? [3] : [1, 2]
      query = query.in('priority_level', urgencyLevel)
    }

    if (minAmount) {
      query = query.gte('required_amount', Number(minAmount))
    }
    
    if (maxAmount) {
      query = query.lte('required_amount', Number(maxAmount))
    }

    // Apply sorting
    switch (sortBy) {
      case 'urgent':
        query = query.order('priority_level', { ascending: false })
        break
      case 'funding':
        query = query.order('total_raised', { ascending: true })
        break
      case 'deadline':
        query = query.order('deadline_date', { ascending: true })
        break
      default:
        query = query.order('created_at', { ascending: false })
    }

    const { data: needs, error } = await query.limit(50)

    if (error) {
      console.error('Brand discovery error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Format for brand portal
    const formattedNeeds = (needs || []).map(need => ({
      id: need.id,
      title: need.title,
      description: need.description,
      required_amount: need.required_amount,
      total_raised: need.total_raised,
      remaining_amount: (need.required_amount || 0) - (need.total_raised || 0),
      currency: need.currency,
      core_values: need.core_values_alignment,
      urgency_level: need.priority_level >= 4 ? 'high' : need.priority_level === 3 ? 'medium' : 'low',
      deadline_date: need.deadline_date,
      funding_percentage: need.required_amount > 0 
        ? Math.round((need.total_raised / need.required_amount) * 100) 
        : 0,
      created_at: need.created_at,
      community: {
        id: (need.communities as any)?.id,
        name: (need.communities as any)?.name,
        description: (need.communities as any)?.description,
        member_count: (need.communities as any)?.member_count
      },
      created_by_name: (need.users as any)
        ? `${(need.users as any).first_name} ${(need.users as any).last_name}`
        : 'Community Member'
    }))

    return NextResponse.json({ 
      needs: formattedNeeds,
      total_count: formattedNeeds.length,
      filters_applied: {
        core_value: coreValue,
        urgency,
        min_amount: minAmount,
        max_amount: maxAmount,
        sort_by: sortBy
      }
    })

  } catch (error) {
    console.error('Brand discovery error:', error)
    return NextResponse.json({ error: 'Failed to load opportunities' }, { status: 500 })
  }
}


