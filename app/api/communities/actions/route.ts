import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { 
  sendActionCreatedEmail,
  sendActionCompletedEmail 
} from '@/services/sendgrid'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { 
      communityId,
      title,
      description,
      type,
      startDate,
      endDate,
      location,
      virtualLink,
      impactGoals
    } = body

    // Validate required fields
    if (!communityId || !title || !description || !type) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if user is admin/moderator of the community
    const { data: membership, error: membershipError } = await supabase
      .from('community_stakeholders')
      .select('role')
      .eq('community_id', communityId)
      .eq('user_id', user.id)
      .single()

    if (membershipError || !membership || !['admin', 'founder', 'moderator'].includes(membership.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions to create actions' },
        { status: 403 }
      )
    }

    // Create the action
    const { data: action, error: actionError } = await supabase
      .from('actions')
      .insert({
        community_id: communityId,
        title,
        description,
        type,
        start_date: startDate,
        end_date: endDate,
        location,
        virtual_link: virtualLink,
        impact_goals: impactGoals,
        created_by: user.id,
        status: 'proposed'
      })
      .select()
      .single()

    if (actionError) {
      return NextResponse.json(
        { error: `Failed to create action: ${actionError.message}` },
        { status: 500 }
      )
    }

    // Send notification emails to community members
    await notifyMembersOfNewAction(supabase, communityId, action)

    return NextResponse.json({
      success: true,
      action
    })

  } catch (error: any) {
    console.error('Unexpected error creating action:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { 
      actionId,
      status,
      completionReport,
      impactSummary,
      participantCount,
      photosUrl
    } = body

    if (!actionId) {
      return NextResponse.json(
        { error: 'Action ID is required' },
        { status: 400 }
      )
    }

    // Get action details
    const { data: action, error: actionError } = await supabase
      .from('actions')
      .select('*, communities(name)')
      .eq('id', actionId)
      .single()

    if (actionError || !action) {
      return NextResponse.json(
        { error: 'Action not found' },
        { status: 404 }
      )
    }

    // Check permissions
    const { data: membership, error: membershipError } = await supabase
      .from('community_stakeholders')
      .select('role')
      .eq('community_id', action.community_id)
      .eq('user_id', user.id)
      .single()

    if (membershipError || !membership || !['admin', 'founder', 'moderator'].includes(membership.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions to update actions' },
        { status: 403 }
      )
    }

    // Update action
    const updateData: any = {}
    if (status) updateData.status = status
    if (completionReport) updateData.completion_report = completionReport
    if (participantCount !== undefined) updateData.participation_count = participantCount
    if (status === 'completed') updateData.completed_at = new Date().toISOString()

    const { error: updateError } = await supabase
      .from('actions')
      .update(updateData)
      .eq('id', actionId)

    if (updateError) {
      return NextResponse.json(
        { error: `Failed to update action: ${updateError.message}` },
        { status: 500 }
      )
    }

    // If action is completed, send completion emails
    if (status === 'completed') {
      await notifyMembersOfCompletedAction(
        supabase,
        action.community_id,
        action.title,
        action.communities.name,
        impactSummary || 'Action completed successfully!',
        participantCount || 0,
        photosUrl
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Action updated successfully'
    })

  } catch (error: any) {
    console.error('Unexpected error updating action:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function notifyMembersOfNewAction(supabase: any, communityId: string, action: any) {
  try {
    // Get community info
    const { data: community } = await supabase
      .from('communities')
      .select('name')
      .eq('id', communityId)
      .single()

    if (!community) return

    // Get active community members
    const { data: members } = await supabase
      .from('community_stakeholders')
      .select('user_id, profiles(email)')
      .eq('community_id', communityId)
      .eq('is_active', true)
      .eq('application_status', 'approved')

    if (!members || members.length === 0) return

    const memberEmails = members
      .map((member: any) => member.profiles?.email)
      .filter(Boolean)

    if (memberEmails.length === 0) return

    // Send notification email
    await sendActionCreatedEmail(
      memberEmails,
      action.title,
      action.description,
      community.name,
      action.type,
      action.start_date,
      action.location || action.virtual_link
    )

    console.log(`✅ Action notification sent to ${memberEmails.length} members`)

  } catch (error) {
    console.error('Failed to notify members of new action:', error)
  }
}

async function notifyMembersOfCompletedAction(
  supabase: any,
  communityId: string,
  actionTitle: string,
  communityName: string,
  impactSummary: string,
  participantCount: number,
  photosUrl?: string
) {
  try {
    // Get active community members
    const { data: members } = await supabase
      .from('community_stakeholders')
      .select('user_id, profiles(email)')
      .eq('community_id', communityId)
      .eq('is_active', true)
      .eq('application_status', 'approved')

    if (!members || members.length === 0) return

    const memberEmails = members
      .map((member: any) => member.profiles?.email)
      .filter(Boolean)

    if (memberEmails.length === 0) return

    // Send completion notification email
    await sendActionCompletedEmail(
      memberEmails,
      actionTitle,
      communityName,
      impactSummary,
      participantCount,
      photosUrl
    )

    console.log(`✅ Action completion notification sent to ${memberEmails.length} members`)

  } catch (error) {
    console.error('Failed to notify members of completed action:', error)
  }
}
