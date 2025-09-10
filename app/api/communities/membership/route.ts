import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { 
  sendCommunityJoinRequestEmail,
  sendCommunityJoinApprovedEmail,
  sendCommunityJoinRejectedEmail 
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
    const { action, communityId, applicationMessage, userId, decision, welcomeMessage, rejectionReason } = body

    switch (action) {
      case 'request_join':
        return await handleJoinRequest(supabase, user.id, communityId, applicationMessage)
      
      case 'approve_member':
        return await handleMemberApproval(supabase, userId, communityId, welcomeMessage)
      
      case 'reject_member':
        return await handleMemberRejection(supabase, userId, communityId, rejectionReason)
      
      default:
        return NextResponse.json(
          { error: 'Invalid action' },
          { status: 400 }
        )
    }

  } catch (error: any) {
    console.error('Unexpected error in membership API:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function handleJoinRequest(
  supabase: any,
  userId: string,
  communityId: string,
  applicationMessage?: string
) {
  try {
    // Get community info
    const { data: community, error: communityError } = await supabase
      .from('communities')
      .select('name, creator_id')
      .eq('id', communityId)
      .single()

    if (communityError || !community) {
      return NextResponse.json({ error: 'Community not found' }, { status: 404 })
    }

    // Get user profile
    const { data: userProfile, error: userError } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', userId)
      .single()

    if (userError || !userProfile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 })
    }

    // Create membership application
    const { data: application, error: applicationError } = await supabase
      .from('community_stakeholders')
      .insert({
        community_id: communityId,
        user_id: userId,
        role: 'member',
        voting_power: 1,
        application_status: 'pending',
        application_message: applicationMessage
      })
      .select()
      .single()

    if (applicationError) {
      return NextResponse.json(
        { error: `Failed to create application: ${applicationError.message}` },
        { status: 500 }
      )
    }

    // Get community admins for notification
    const { data: admins } = await supabase
      .from('community_stakeholders')
      .select('user_id, profiles(email, full_name)')
      .eq('community_id', communityId)
      .in('role', ['admin', 'founder'])

    const adminEmails = admins
      ?.map((admin: any) => admin.profiles?.email)
      .filter(Boolean) || []

    // Send notification email to admins
    if (adminEmails.length > 0) {
      await sendCommunityJoinRequestEmail(
        adminEmails,
        community.name,
        userProfile.full_name || 'New Member',
        applicationMessage
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Join request submitted successfully',
      application
    })

  } catch (error: any) {
    console.error('Error handling join request:', error)
    return NextResponse.json(
      { error: 'Failed to process join request' },
      { status: 500 }
    )
  }
}

async function handleMemberApproval(
  supabase: any,
  userId: string,
  communityId: string,
  welcomeMessage?: string
) {
  try {
    // Update application status
    const { error: updateError } = await supabase
      .from('community_stakeholders')
      .update({ 
        application_status: 'approved',
        is_active: true,
        joined_at: new Date().toISOString()
      })
      .eq('user_id', userId)
      .eq('community_id', communityId)

    if (updateError) {
      return NextResponse.json(
        { error: `Failed to approve member: ${updateError.message}` },
        { status: 500 }
      )
    }

    // Get user and community info for email
    const { data: userProfile } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', userId)
      .single()

    const { data: community } = await supabase
      .from('communities')
      .select('name')
      .eq('id', communityId)
      .single()

    // Send approval email
    if (userProfile?.email && community?.name) {
      await sendCommunityJoinApprovedEmail(
        userProfile.email,
        userProfile.full_name || 'Member',
        community.name,
        welcomeMessage
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Member approved successfully'
    })

  } catch (error: any) {
    console.error('Error approving member:', error)
    return NextResponse.json(
      { error: 'Failed to approve member' },
      { status: 500 }
    )
  }
}

async function handleMemberRejection(
  supabase: any,
  userId: string,
  communityId: string,
  rejectionReason?: string
) {
  try {
    // Update application status
    const { error: updateError } = await supabase
      .from('community_stakeholders')
      .update({ 
        application_status: 'rejected'
      })
      .eq('user_id', userId)
      .eq('community_id', communityId)

    if (updateError) {
      return NextResponse.json(
        { error: `Failed to reject member: ${updateError.message}` },
        { status: 500 }
      )
    }

    // Get user and community info for email
    const { data: userProfile } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', userId)
      .single()

    const { data: community } = await supabase
      .from('communities')
      .select('name')
      .eq('id', communityId)
      .single()

    // Send rejection email
    if (userProfile?.email && community?.name) {
      await sendCommunityJoinRejectedEmail(
        userProfile.email,
        userProfile.full_name || 'Applicant',
        community.name,
        rejectionReason
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Member application rejected'
    })

  } catch (error: any) {
    console.error('Error rejecting member:', error)
    return NextResponse.json(
      { error: 'Failed to reject member' },
      { status: 500 }
    )
  }
}
