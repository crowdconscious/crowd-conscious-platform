import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendMonthlyImpactReport } from '@/services/sendgrid'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get authenticated user (should be admin for manual trigger)
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { month, year, userIds } = body

    // Validate input
    if (!month || !year) {
      return NextResponse.json(
        { error: 'Month and year are required' },
        { status: 400 }
      )
    }

    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0)

    let targetUserIds = userIds
    
    // If no specific users provided, get all active users
    if (!targetUserIds || targetUserIds.length === 0) {
      const { data: allUsers, error: usersError } = await supabase
        .from('profiles')
        .select('id')
        .eq('is_active', true)

      if (usersError) {
        return NextResponse.json(
          { error: 'Failed to fetch users' },
          { status: 500 }
        )
      }

      targetUserIds = allUsers?.map(u => u.id) || []
    }

    const reports = []
    let successCount = 0
    let errorCount = 0

    // Generate and send reports for each user
    for (const userId of targetUserIds) {
      try {
        const reportData = await generateUserImpactReport(supabase, userId, startDate, endDate)
        
        if (reportData.user.email) {
          const success = await sendMonthlyImpactReport(
            reportData.user.email,
            reportData.user.full_name || 'Community Member',
            {
              month: startDate.toLocaleDateString('en-US', { month: 'long' }),
              year: year,
              communitiesJoined: reportData.communitiesJoined,
              actionsParticipated: reportData.actionsParticipated,
              impactPoints: reportData.impactPoints,
              topCommunity: reportData.topCommunity,
              totalFunding: reportData.totalFunding,
              beneficiariesReached: reportData.beneficiariesReached,
              personalHighlights: reportData.personalHighlights,
              upcomingActions: reportData.upcomingActions
            }
          )

          if (success) {
            successCount++
          } else {
            errorCount++
          }
        }

        reports.push({
          userId,
          email: reportData.user.email,
          success: true,
          ...reportData
        })

      } catch (error) {
        console.error(`Failed to generate report for user ${userId}:`, error)
        errorCount++
        reports.push({
          userId,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return NextResponse.json({
      success: true,
      summary: {
        totalUsers: targetUserIds.length,
        emailsSent: successCount,
        errors: errorCount,
        month: startDate.toLocaleDateString('en-US', { month: 'long' }),
        year: year
      },
      reports
    })

  } catch (error: any) {
    console.error('Unexpected error generating monthly reports:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function generateUserImpactReport(
  supabase: any,
  userId: string,
  startDate: Date,
  endDate: Date
) {
  // Get user profile
  const { data: user, error: userError } = await supabase
    .from('profiles')
    .select('email, full_name')
    .eq('id', userId)
    .single()

  if (userError || !user) {
    throw new Error('User not found')
  }

  // Get communities joined this month
  const { data: newMemberships } = await supabase
    .from('community_stakeholders')
    .select('community_id, communities(name)')
    .eq('user_id', userId)
    .gte('joined_at', startDate.toISOString())
    .lte('joined_at', endDate.toISOString())

  const communitiesJoined = newMemberships?.length || 0

  // Get all user communities for other calculations
  const { data: allMemberships } = await supabase
    .from('community_stakeholders')
    .select('community_id, communities(name), role, voting_power')
    .eq('user_id', userId)
    .eq('is_active', true)
    .eq('application_status', 'approved')

  // Get actions participated in this month
  const { data: actionParticipations } = await supabase
    .from('action_participants')
    .select('action_id, actions(title, type, community_id, communities(name))')
    .eq('user_id', userId)
    .gte('participated_at', startDate.toISOString())
    .lte('participated_at', endDate.toISOString())

  const actionsParticipated = actionParticipations?.length || 0

  // Calculate impact points (based on participation and role)
  let impactPoints = 0
  if (allMemberships) {
    for (const membership of allMemberships) {
      impactPoints += membership.voting_power || 1
    }
  }
  impactPoints += actionsParticipated * 10 // 10 points per action

  // Find top community (most actions participated)
  let topCommunity = 'None'
  if (actionParticipations && actionParticipations.length > 0) {
    const communityCount: Record<string, number> = {}
    actionParticipations.forEach((participation: any) => {
      const communityName = participation.actions?.communities?.name
      if (communityName) {
        communityCount[communityName] = (communityCount[communityName] || 0) + 1
      }
    })
    
    const topCommunityEntry = Object.entries(communityCount).reduce((a, b) => 
      a[1] > b[1] ? a : b
    )
    topCommunity = topCommunityEntry[0]
  }

  // Get sponsorships made (for brands) or received (for communities)
  const { data: sponsorships } = await supabase
    .from('sponsorships')
    .select('amount, community_id, communities(name)')
    .or(`brand_id.eq.${userId},community_id.in.(${allMemberships?.map((m: any) => m.community_id).join(',') || ''})`)
    .gte('created_at', startDate.toISOString())
    .lte('created_at', endDate.toISOString())

  const totalFunding = sponsorships?.reduce((sum: number, s: any) => sum + (s.amount || 0), 0) || 0

  // Estimate beneficiaries reached (simplified calculation)
  const beneficiariesReached = actionsParticipated * 15 + communitiesJoined * 5

  // Generate personal highlights
  const personalHighlights = []
  if (communitiesJoined > 0) {
    personalHighlights.push(`Joined ${communitiesJoined} new ${communitiesJoined === 1 ? 'community' : 'communities'}`)
  }
  if (actionsParticipated > 0) {
    personalHighlights.push(`Participated in ${actionsParticipated} ${actionsParticipated === 1 ? 'action' : 'actions'}`)
  }
  if (totalFunding > 0) {
    personalHighlights.push(`Contributed $${(totalFunding / 100).toFixed(2)} in funding`)
  }
  if (personalHighlights.length === 0) {
    personalHighlights.push('Stayed connected with the community platform')
  }

  // Get upcoming actions for next month
  const nextMonthStart = new Date(endDate)
  nextMonthStart.setDate(endDate.getDate() + 1)
  const nextMonthEnd = new Date(nextMonthStart)
  nextMonthEnd.setMonth(nextMonthEnd.getMonth() + 1)

  const { data: upcomingActionsData } = await supabase
    .from('actions')
    .select('title, start_date, communities(name)')
    .in('community_id', allMemberships?.map((m: any) => m.community_id) || [])
    .gte('start_date', nextMonthStart.toISOString())
    .lte('start_date', nextMonthEnd.toISOString())
    .eq('status', 'approved')
    .limit(5)

  const upcomingActions = upcomingActionsData?.map((action: any) => ({
    title: action.title,
    date: new Date(action.start_date).toLocaleDateString(),
    community: action.communities?.name || 'Unknown'
  })) || []

  return {
    user,
    communitiesJoined,
    actionsParticipated,
    impactPoints,
    topCommunity,
    totalFunding,
    beneficiariesReached,
    personalHighlights,
    upcomingActions
  }
}

// GET endpoint to preview report data without sending emails
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const month = parseInt(searchParams.get('month') || '0')
    const year = parseInt(searchParams.get('year') || '0')

    if (!userId || !month || !year) {
      return NextResponse.json(
        { error: 'userId, month, and year are required' },
        { status: 400 }
      )
    }

    const startDate = new Date(year, month - 1, 1)
    const endDate = new Date(year, month, 0)

    const reportData = await generateUserImpactReport(supabase, userId, startDate, endDate)

    return NextResponse.json({
      success: true,
      reportData,
      period: {
        month: startDate.toLocaleDateString('en-US', { month: 'long' }),
        year: year,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString()
      }
    })

  } catch (error: any) {
    console.error('Error generating preview report:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    )
  }
}
