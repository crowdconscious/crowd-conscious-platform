import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Check if user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const actionType = searchParams.get('type') // 'event', 'challenge', 'poll', 'initiative'
    const status = searchParams.get('status') // 'active', 'completed', 'proposed'
    const communityId = searchParams.get('community_id')
    const limit = parseInt(searchParams.get('limit') || '50')

    // Build query
    let query = supabase
      .from('actions')
      .select(`
        *,
        communities:community_id (
          id,
          name,
          core_values
        ),
        creator:created_by (
          id,
          email,
          full_name
        ),
        validations:action_validations (
          id,
          validator_id,
          vote,
          comment
        )
      `)
      .order('created_at', { ascending: false })
      .limit(limit)

    // Apply filters
    if (actionType) {
      query = query.eq('type', actionType)
    }
    
    if (status) {
      query = query.eq('status', status)
    }
    
    if (communityId) {
      query = query.eq('community_id', communityId)
    }

    // Only show active actions by default
    if (!status) {
      query = query.eq('is_active', true)
    }

    const { data: actions, error } = await query

    if (error) {
      console.error('Error fetching actions:', error)
      return NextResponse.json({ error: 'Failed to fetch actions' }, { status: 500 })
    }

    // Transform the data to match frontend expectations
    const transformedActions = actions?.map(action => {
      const validationCount = action.validations?.length || 0
      const targetParticipants = action.max_participants || 100
      
      // Calculate poll results if it's a poll
      let pollResults = null
      if (action.type === 'poll' && action.voting_options) {
        // For now, generate mock poll results since we don't have real poll responses yet
        const totalVotes = Math.floor(Math.random() * 100) + 20
        pollResults = action.voting_options.map((option: string) => ({
          option,
          votes: Math.floor(Math.random() * totalVotes/action.voting_options.length)
        }))
      }

      return {
        id: action.id,
        title: action.title,
        description: action.description,
        type: action.type,
        status: action.status,
        community_id: action.community_id,
        community_name: action.communities?.name || 'Unknown Community',
        core_values: action.communities?.core_values || [],
        start_date: action.start_date,
        end_date: action.end_date,
        location: action.location_address || action.location,
        participants_count: action.current_participants || 0,
        target_participants: targetParticipants,
        created_at: action.created_at,
        creator: action.creator,
        poll_options: pollResults,
        content: action.content,
        images: action.images || [],
        is_featured: action.is_featured
      }
    }) || []

    return NextResponse.json({
      actions: transformedActions,
      total: transformedActions.length
    })

  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Check if user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    
    const {
      title,
      description,
      type,
      community_id,
      start_date,
      end_date,
      location_address,
      max_participants,
      voting_options,
      content
    } = body

    // Validate required fields
    if (!title || !type || !community_id) {
      return NextResponse.json({ 
        error: 'Missing required fields: title, type, community_id' 
      }, { status: 400 })
    }

    // Check if user is a member of the community
    const { data: membership } = await supabase
      .from('community_members')
      .select('id')
      .eq('community_id', community_id)
      .eq('user_id', user.id)
      .single()

    if (!membership) {
      return NextResponse.json({ 
        error: 'You must be a member of this community to create actions' 
      }, { status: 403 })
    }

    // Create the action
    const { data: action, error } = await supabase
      .from('actions')
      .insert({
        title,
        description,
        type,
        community_id,
        created_by: user.id,
        start_date,
        end_date,
        location_address,
        max_participants: max_participants || null,
        voting_options: voting_options || [],
        content: content || {},
        status: 'active', // Actions are active by default, validation can come later
        is_active: true
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating action:', error)
      return NextResponse.json({ error: 'Failed to create action' }, { status: 500 })
    }

    return NextResponse.json({ action }, { status: 201 })

  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
