import sgMail from '@sendgrid/mail'

// Initialize SendGrid with API key
if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY)
} else {
  console.warn('⚠️ SENDGRID_API_KEY not found. Email functionality will be limited.')
}

// Email template IDs (to be created in SendGrid dashboard)
export const SENDGRID_TEMPLATES = {
  WELCOME: process.env.SENDGRID_TEMPLATE_WELCOME || 'd-welcome123',
  COMMUNITY_JOIN_REQUEST: process.env.SENDGRID_TEMPLATE_COMMUNITY_JOIN || 'd-join123',
  COMMUNITY_JOIN_APPROVED: process.env.SENDGRID_TEMPLATE_JOIN_APPROVED || 'd-approved123',
  COMMUNITY_JOIN_REJECTED: process.env.SENDGRID_TEMPLATE_JOIN_REJECTED || 'd-rejected123',
  ACTION_CREATED: process.env.SENDGRID_TEMPLATE_ACTION_CREATED || 'd-action123',
  ACTION_COMPLETED: process.env.SENDGRID_TEMPLATE_ACTION_COMPLETED || 'd-completed123',
  SPONSORSHIP_RECEIVED: process.env.SENDGRID_TEMPLATE_SPONSORSHIP || 'd-sponsor123',
  MONTHLY_IMPACT_REPORT: process.env.SENDGRID_TEMPLATE_MONTHLY_REPORT || 'd-monthly123',
  PROFILE_VERIFICATION: process.env.SENDGRID_TEMPLATE_VERIFICATION || 'd-verify123',
}

export interface EmailOptions {
  to: string | string[]
  subject?: string
  templateId?: string
  dynamicTemplateData?: Record<string, any>
  html?: string
  text?: string
  from?: string
  replyTo?: string
  attachments?: Array<{
    content: string
    filename: string
    type: string
    disposition: string
  }>
}

/**
 * Send email using SendGrid
 */
export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    if (!process.env.SENDGRID_API_KEY) {
      console.log('📧 Email would be sent (SendGrid not configured):', {
        to: options.to,
        subject: options.subject,
        templateId: options.templateId
      })
      return true
    }

    const msg = {
      to: options.to,
      from: options.from || process.env.SENDGRID_FROM_EMAIL || 'noreply@crowdconscious.app',
      replyTo: options.replyTo,
      subject: options.subject,
      html: options.html,
      text: options.text,
      templateId: options.templateId,
      dynamicTemplateData: options.dynamicTemplateData,
      attachments: options.attachments,
    }

    await sgMail.send(msg)
    console.log('✅ Email sent successfully to:', options.to)
    return true

  } catch (error) {
    console.error('❌ Failed to send email:', error)
    return false
  }
}

/**
 * Send welcome email to new users
 */
export async function sendWelcomeEmail(userEmail: string, userName: string, userType: 'individual' | 'brand' | 'admin'): Promise<boolean> {
  return sendEmail({
    to: userEmail,
    templateId: SENDGRID_TEMPLATES.WELCOME,
    dynamicTemplateData: {
      user_name: userName,
      user_type: userType,
      dashboard_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
      communities_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities`,
      brand_portal_url: `${process.env.NEXT_PUBLIC_APP_URL}/brand-portal`,
      app_name: 'Crowd Conscious',
      support_email: process.env.SENDGRID_SUPPORT_EMAIL || 'support@crowdconscious.app'
    }
  })
}

/**
 * Send community join request notification to admins
 */
export async function sendCommunityJoinRequestEmail(
  adminEmails: string[],
  communityName: string,
  applicantName: string,
  applicationMessage?: string
): Promise<boolean> {
  return sendEmail({
    to: adminEmails,
    templateId: SENDGRID_TEMPLATES.COMMUNITY_JOIN_REQUEST,
    dynamicTemplateData: {
      community_name: communityName,
      applicant_name: applicantName,
      application_message: applicationMessage || 'No message provided',
      review_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities/manage/applications`,
      community_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities/${communityName.toLowerCase().replace(/\s+/g, '-')}`
    }
  })
}

/**
 * Send community join approval notification
 */
export async function sendCommunityJoinApprovedEmail(
  userEmail: string,
  userName: string,
  communityName: string,
  welcomeMessage?: string
): Promise<boolean> {
  return sendEmail({
    to: userEmail,
    templateId: SENDGRID_TEMPLATES.COMMUNITY_JOIN_APPROVED,
    dynamicTemplateData: {
      user_name: userName,
      community_name: communityName,
      welcome_message: welcomeMessage || `Welcome to ${communityName}! We're excited to have you as part of our community.`,
      community_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities/${communityName.toLowerCase().replace(/\s+/g, '-')}`,
      getting_started_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities/${communityName.toLowerCase().replace(/\s+/g, '-')}/getting-started`
    }
  })
}

/**
 * Send community join rejection notification
 */
export async function sendCommunityJoinRejectedEmail(
  userEmail: string,
  userName: string,
  communityName: string,
  rejectionReason?: string
): Promise<boolean> {
  return sendEmail({
    to: userEmail,
    templateId: SENDGRID_TEMPLATES.COMMUNITY_JOIN_REJECTED,
    dynamicTemplateData: {
      user_name: userName,
      community_name: communityName,
      rejection_reason: rejectionReason || 'Your application did not meet the community requirements at this time.',
      browse_communities_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities`,
      support_email: process.env.SENDGRID_SUPPORT_EMAIL || 'support@crowdconscious.app'
    }
  })
}

/**
 * Send action/event created notification
 */
export async function sendActionCreatedEmail(
  memberEmails: string[],
  actionTitle: string,
  actionDescription: string,
  communityName: string,
  actionType: 'event' | 'challenge' | 'poll',
  actionDate?: string,
  actionLocation?: string
): Promise<boolean> {
  return sendEmail({
    to: memberEmails,
    templateId: SENDGRID_TEMPLATES.ACTION_CREATED,
    dynamicTemplateData: {
      action_title: actionTitle,
      action_description: actionDescription,
      community_name: communityName,
      action_type: actionType,
      action_date: actionDate,
      action_location: actionLocation,
      action_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities/${communityName.toLowerCase().replace(/\s+/g, '-')}/actions`,
      community_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities/${communityName.toLowerCase().replace(/\s+/g, '-')}`
    }
  })
}

/**
 * Send action completion notification
 */
export async function sendActionCompletedEmail(
  memberEmails: string[],
  actionTitle: string,
  communityName: string,
  impactSummary: string,
  participantCount: number,
  photosUrl?: string
): Promise<boolean> {
  return sendEmail({
    to: memberEmails,
    templateId: SENDGRID_TEMPLATES.ACTION_COMPLETED,
    dynamicTemplateData: {
      action_title: actionTitle,
      community_name: communityName,
      impact_summary: impactSummary,
      participant_count: participantCount,
      photos_url: photosUrl,
      community_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities/${communityName.toLowerCase().replace(/\s+/g, '-')}`,
      next_actions_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities/${communityName.toLowerCase().replace(/\s+/g, '-')}/actions`
    }
  })
}

/**
 * Send sponsorship received notification
 */
export async function sendSponsorshipReceivedEmail(
  communityAdminEmails: string[],
  brandName: string,
  sponsorshipAmount: number,
  needTitle: string,
  communityName: string,
  message?: string
): Promise<boolean> {
  return sendEmail({
    to: communityAdminEmails,
    templateId: SENDGRID_TEMPLATES.SPONSORSHIP_RECEIVED,
    dynamicTemplateData: {
      brand_name: brandName,
      sponsorship_amount: new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(sponsorshipAmount / 100),
      need_title: needTitle,
      community_name: communityName,
      sponsor_message: message || 'No message from sponsor',
      manage_sponsorship_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities/${communityName.toLowerCase().replace(/\s+/g, '-')}/sponsorships`,
      thank_sponsor_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities/${communityName.toLowerCase().replace(/\s+/g, '-')}/thank-sponsors`
    }
  })
}

/**
 * Send monthly impact report
 */
export async function sendMonthlyImpactReport(
  userEmail: string,
  userName: string,
  reportData: {
    month: string
    year: number
    communitiesJoined: number
    actionsParticipated: number
    impactPoints: number
    topCommunity: string
    totalFunding: number
    beneficiariesReached: number
    personalHighlights: string[]
    upcomingActions: Array<{
      title: string
      date: string
      community: string
    }>
  }
): Promise<boolean> {
  return sendEmail({
    to: userEmail,
    templateId: SENDGRID_TEMPLATES.MONTHLY_IMPACT_REPORT,
    dynamicTemplateData: {
      user_name: userName,
      report_month: reportData.month,
      report_year: reportData.year,
      communities_joined: reportData.communitiesJoined,
      actions_participated: reportData.actionsParticipated,
      impact_points: reportData.impactPoints,
      top_community: reportData.topCommunity,
      total_funding: new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(reportData.totalFunding / 100),
      beneficiaries_reached: reportData.beneficiariesReached,
      personal_highlights: reportData.personalHighlights,
      upcoming_actions: reportData.upcomingActions,
      dashboard_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
      communities_url: `${process.env.NEXT_PUBLIC_APP_URL}/communities`,
      unsubscribe_url: `${process.env.NEXT_PUBLIC_APP_URL}/unsubscribe`
    }
  })
}

/**
 * Send profile verification email
 */
export async function sendProfileVerificationEmail(
  userEmail: string,
  userName: string,
  verificationLink: string
): Promise<boolean> {
  return sendEmail({
    to: userEmail,
    templateId: SENDGRID_TEMPLATES.PROFILE_VERIFICATION,
    dynamicTemplateData: {
      user_name: userName,
      verification_link: verificationLink,
      app_name: 'Crowd Conscious',
      support_email: process.env.SENDGRID_SUPPORT_EMAIL || 'support@crowdconscious.app'
    }
  })
}

/**
 * Send bulk email to community members
 */
export async function sendCommunityBulkEmail(
  memberEmails: string[],
  subject: string,
  htmlContent: string,
  communityName: string,
  senderName: string
): Promise<boolean> {
  // SendGrid allows up to 1000 recipients per request
  const batchSize = 1000
  const batches = []
  
  for (let i = 0; i < memberEmails.length; i += batchSize) {
    batches.push(memberEmails.slice(i, i + batchSize))
  }

  const results = await Promise.all(
    batches.map(batch => 
      sendEmail({
        to: batch,
        subject: `[${communityName}] ${subject}`,
        html: htmlContent,
        from: `${senderName} <noreply@crowdconscious.app>`,
        replyTo: process.env.SENDGRID_SUPPORT_EMAIL || 'support@crowdconscious.app'
      })
    )
  )

  return results.every(result => result === true)
}

/**
 * Generate and send test email for template validation
 */
export async function sendTestEmail(
  templateId: string,
  testEmail: string,
  testData: Record<string, any>
): Promise<boolean> {
  return sendEmail({
    to: testEmail,
    subject: '[TEST] Email Template Validation',
    templateId,
    dynamicTemplateData: {
      ...testData,
      is_test: true
    }
  })
}
