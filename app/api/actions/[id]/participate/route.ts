import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    
    // Check if user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: actionId } = await params
    const body = await request.json()
    const { participation_type = 'participant', response_data = {} } = body

    // Check if action exists and is active
    const { data: action, error: actionError } = await supabase
      .from('actions')
      .select('id, type, status, is_active, max_participants, community_id, current_participants')
      .eq('id', actionId)
      .single()

    if (actionError || !action) {
      return NextResponse.json({ error: 'Action not found' }, { status: 404 })
    }

    if (!action.is_active || action.status !== 'active') {
      return NextResponse.json({ error: 'Action is not active' }, { status: 400 })
    }

    // Check if user is already participating
    const { data: existingParticipation } = await supabase
      .from('action_participants')
      .select('id')
      .eq('action_id', actionId)
      .eq('user_id', user.id)
      .single()

    if (existingParticipation) {
      return NextResponse.json({ error: 'Already participating in this action' }, { status: 400 })
    }

    // Check if action has reached max participants
    if (action.max_participants) {
      const { count } = await supabase
        .from('action_participants')
        .select('id', { count: 'exact' })
        .eq('action_id', actionId)

      if (count && count >= action.max_participants) {
        return NextResponse.json({ error: 'Action has reached maximum participants' }, { status: 400 })
      }
    }

    // Check if user is a member of the community
    const { data: membership } = await supabase
      .from('community_members')
      .select('id')
      .eq('community_id', action.community_id)
      .eq('user_id', user.id)
      .single()

    if (!membership) {
      return NextResponse.json({ 
        error: 'You must be a member of this community to participate' 
      }, { status: 403 })
    }

    // Create participation record
    const { data: participation, error: participationError } = await supabase
      .from('action_participants')
      .insert({
        action_id: actionId,
        user_id: user.id,
        participation_type,
        response_data,
        is_confirmed: true // Auto-confirm for now
      })
      .select()
      .single()

    if (participationError) {
      console.error('Error creating participation:', participationError)
      return NextResponse.json({ error: 'Failed to join action' }, { status: 500 })
    }

    // Update action participant count
    const { error: updateError } = await supabase
      .from('actions')
      .update({ 
        current_participants: action.current_participants ? action.current_participants + 1 : 1
      })
      .eq('id', actionId)

    if (updateError) {
      console.error('Error updating participant count:', updateError)
    }

    return NextResponse.json({ 
      message: 'Successfully joined action',
      participation 
    }, { status: 201 })

  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    
    // Check if user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: actionId } = await params

    // Remove participation
    const { error: deleteError } = await supabase
      .from('action_participants')
      .delete()
      .eq('action_id', actionId)
      .eq('user_id', user.id)

    if (deleteError) {
      console.error('Error removing participation:', deleteError)
      return NextResponse.json({ error: 'Failed to leave action' }, { status: 500 })
    }

    // Update action participant count
    const { data: action } = await supabase
      .from('actions')
      .select('current_participants')
      .eq('id', actionId)
      .single()

    if (action && action.current_participants > 0) {
      await supabase
        .from('actions')
        .update({ 
          current_participants: action.current_participants - 1
        })
        .eq('id', actionId)
    }

    return NextResponse.json({ 
      message: 'Successfully left action'
    })

  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

