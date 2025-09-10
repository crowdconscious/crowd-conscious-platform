import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// Get community actions
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  
  const { data: actions, error } = await supabase
    .from('actions')
    .select(`
      id, action_type, title, description, start_date, end_date,
      location_address, max_participants, current_participants,
      required_core_values, status, required_validations, current_validations,
      created_at, created_by_user_id,
      users!created_by_user_id(first_name, last_name)
    `)
    .eq('community_id', id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('GET /actions error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const formattedActions = (actions || []).map(action => ({
    id: action.id,
    action_type: action.action_type,
    title: action.title,
    description: action.description,
    start_date: action.start_date,
    end_date: action.end_date,
    location_address: action.location_address,
    max_participants: action.max_participants,
    current_participants: action.current_participants,
    required_core_values: action.required_core_values,
    status: action.status,
    required_validations: action.required_validations,
    current_validations: action.current_validations,
    validation_progress: action.required_validations > 0 
      ? Math.round((action.current_validations / action.required_validations) * 100)
      : 0,
    created_at: action.created_at,
    created_by_name: (action.users as any) ? `${(action.users as any).first_name} ${(action.users as any).last_name}` : 'Unknown'
  }))

  return NextResponse.json({ actions: formattedActions })
}

// Create new community action
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check if user is community member
  const { data: membership } = await supabase
    .from('community_stakeholders')
    .select('role')
    .eq('community_id', id)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .single()

  if (!membership) {
    return NextResponse.json({ error: 'Must be a community member to create actions' }, { status: 403 })
  }

  const { 
    action_type,
    title, 
    description, 
    start_date,
    end_date,
    location_address,
    max_participants,
    required_core_values,
    content
  } = await request.json()

  if (!action_type || !title || !description) {
    return NextResponse.json({ 
      error: 'Missing required fields: action_type, title, description' 
    }, { status: 400 })
  }

  // Validate action type
  const validActionTypes = ['event', 'challenge', 'poll', 'initiative']
  if (!validActionTypes.includes(action_type)) {
    return NextResponse.json({ 
      error: `Invalid action type. Must be one of: ${validActionTypes.join(', ')}` 
    }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('actions')
    .insert({
      community_id: id,
      created_by_user_id: user.id,
      action_type,
      title,
      description,
      start_date: start_date || null,
      end_date: end_date || null,
      location_address: location_address || null,
      max_participants: max_participants || null,
      required_core_values: required_core_values || [],
      content: content || {},
      status: 'proposed', // Needs validation from stakeholders
      required_validations: 3, // Default requirement
      current_validations: 0
    })
    .select('id')
    .single()

  if (error) {
    console.error('POST /actions error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ id: data?.id })
}


