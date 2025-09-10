import { NextRequest, NextResponse } from 'next/server'
import { 
  sendWelcomeEmail,
  sendCommunityJoinRequestEmail,
  sendCommunityJoinApprovedEmail,
  sendActionCreatedEmail,
  sendMonthlyImpactReport,
  sendTestEmail 
} from '@/services/sendgrid'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, email, ...params } = body

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      )
    }

    let success = false
    let message = ''

    switch (type) {
      case 'welcome':
        success = await sendWelcomeEmail(
          email,
          params.userName || 'Test User',
          params.userType || 'individual'
        )
        message = 'Welcome email sent'
        break

      case 'join_request':
        success = await sendCommunityJoinRequestEmail(
          [email],
          params.communityName || 'Test Community',
          params.applicantName || 'Test Applicant',
          params.applicationMessage || 'Test application message'
        )
        message = 'Join request email sent'
        break

      case 'join_approved':
        success = await sendCommunityJoinApprovedEmail(
          email,
          params.userName || 'Test User',
          params.communityName || 'Test Community',
          params.welcomeMessage || 'Welcome to our community!'
        )
        message = 'Join approval email sent'
        break

      case 'action_created':
        success = await sendActionCreatedEmail(
          [email],
          params.actionTitle || 'Test Action',
          params.actionDescription || 'This is a test action',
          params.communityName || 'Test Community',
          params.actionType || 'event',
          params.actionDate || '2024-12-25',
          params.actionLocation || 'Test Location'
        )
        message = 'Action created email sent'
        break

      case 'monthly_report':
        success = await sendMonthlyImpactReport(
          email,
          params.userName || 'Test User',
          {
            month: 'December',
            year: 2024,
            communitiesJoined: 2,
            actionsParticipated: 5,
            impactPoints: 150,
            topCommunity: 'Eco Warriors',
            totalFunding: 25000, // $250.00
            beneficiariesReached: 75,
            personalHighlights: [
              'Joined 2 new communities',
              'Participated in 5 actions',
              'Earned 150 impact points'
            ],
            upcomingActions: [
              {
                title: 'Beach Cleanup',
                date: '2025-01-15',
                community: 'Eco Warriors'
              },
              {
                title: 'Community Garden',
                date: '2025-01-20',
                community: 'Green Neighbors'
              }
            ]
          }
        )
        message = 'Monthly report email sent'
        break

      case 'template_test':
        if (!params.templateId || !params.testData) {
          return NextResponse.json(
            { error: 'templateId and testData are required for template tests' },
            { status: 400 }
          )
        }
        success = await sendTestEmail(
          params.templateId,
          email,
          params.testData
        )
        message = 'Template test email sent'
        break

      default:
        return NextResponse.json(
          { error: 'Invalid email type. Use: welcome, join_request, join_approved, action_created, monthly_report, template_test' },
          { status: 400 }
        )
    }

    return NextResponse.json({
      success,
      message,
      email,
      type
    })

  } catch (error: any) {
    console.error('Test email error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to send test email' },
      { status: 500 }
    )
  }
}

// GET endpoint for email testing instructions
export async function GET() {
  return NextResponse.json({
    message: 'Email Testing Endpoint',
    usage: 'POST to this endpoint with the following structure',
    examples: {
      welcome: {
        type: 'welcome',
        email: 'test@example.com',
        userName: 'John Doe',
        userType: 'individual'
      },
      join_request: {
        type: 'join_request',
        email: 'admin@example.com',
        communityName: 'Eco Warriors',
        applicantName: 'Jane Smith',
        applicationMessage: 'I want to help with environmental initiatives!'
      },
      monthly_report: {
        type: 'monthly_report',
        email: 'user@example.com',
        userName: 'John Doe'
      },
      template_test: {
        type: 'template_test',
        email: 'test@example.com',
        templateId: 'd-your_template_id',
        testData: {
          user_name: 'Test User',
          community_name: 'Test Community'
        }
      }
    },
    available_types: [
      'welcome',
      'join_request', 
      'join_approved',
      'action_created',
      'monthly_report',
      'template_test'
    ]
  })
}
