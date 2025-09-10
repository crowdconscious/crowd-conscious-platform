# SendGrid Email Setup Guide

## 1. Environment Variables Setup

Add these variables to your `.env.local` file:

```bash
# SendGrid Configuration
SENDGRID_API_KEY=SG.your_sendgrid_api_key_here
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
SENDGRID_SUPPORT_EMAIL=support@yourdomain.com

# SendGrid Template IDs (create these in SendGrid dashboard)
SENDGRID_TEMPLATE_WELCOME=d-welcome_template_id
SENDGRID_TEMPLATE_COMMUNITY_JOIN=d-join_request_template_id
SENDGRID_TEMPLATE_JOIN_APPROVED=d-join_approved_template_id
SENDGRID_TEMPLATE_JOIN_REJECTED=d-join_rejected_template_id
SENDGRID_TEMPLATE_ACTION_CREATED=d-action_created_template_id
SENDGRID_TEMPLATE_ACTION_COMPLETED=d-action_completed_template_id
SENDGRID_TEMPLATE_SPONSORSHIP=d-sponsorship_template_id
SENDGRID_TEMPLATE_MONTHLY_REPORT=d-monthly_report_template_id
SENDGRID_TEMPLATE_VERIFICATION=d-verification_template_id

# Security
CRON_SECRET=your_random_cron_secret_here
API_SECRET=your_random_api_secret_here
```

## 2. Install SendGrid Package

```bash
npm install @sendgrid/mail
```

## 3. SendGrid Account Setup

### Get API Key:

1. Go to SendGrid Dashboard → Settings → API Keys
2. Create new API key with "Full Access"
3. Copy the key to `SENDGRID_API_KEY`

### Verify Domain/Email:

1. Go to Settings → Sender Authentication
2. Verify your domain or single sender email
3. Use verified email in `SENDGRID_FROM_EMAIL`

## 4. Create Email Templates

Create these dynamic templates in SendGrid Dashboard → Email API → Dynamic Templates:

### Template: Welcome Email

**Subject:** Welcome to Crowd Conscious, {{user_name}}!

**HTML:**

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Welcome to Crowd Conscious</title>
  </head>
  <body
    style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;"
  >
    <div
      style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;"
    >
      <h1 style="margin: 0; font-size: 28px;">
        🌟 Welcome to Crowd Conscious!
      </h1>
      <p style="margin: 10px 0 0 0; font-size: 18px;">
        Where communities create lasting impact
      </p>
    </div>

    <div style="padding: 20px 0;">
      <p>Hi {{user_name}},</p>

      <p>
        Welcome to the Crowd Conscious community! We're thrilled to have you
        join our platform where local communities come together to create
        meaningful change.
      </p>

      {{#if (eq user_type "individual")}}
      <div
        style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;"
      >
        <h3 style="color: #495057; margin-top: 0;">
          🏘️ As a Community Member, you can:
        </h3>
        <ul style="color: #6c757d;">
          <li>Join local communities aligned with your values</li>
          <li>Participate in impactful actions and events</li>
          <li>Collaborate on community needs and initiatives</li>
          <li>Track your personal impact over time</li>
        </ul>
      </div>
      {{/if}} {{#if (eq user_type "brand")}}
      <div
        style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;"
      >
        <h3 style="color: #495057; margin-top: 0;">
          🏢 As a Brand Partner, you can:
        </h3>
        <ul style="color: #6c757d;">
          <li>Discover authentic community sponsorship opportunities</li>
          <li>Support local initiatives that matter</li>
          <li>Receive impact reports and certifications</li>
          <li>Build meaningful relationships with communities</li>
        </ul>
      </div>
      {{/if}}

      <div style="text-align: center; margin: 30px 0;">
        <a
          href="{{dashboard_url}}"
          style="background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;"
          >Get Started</a
        >
      </div>

      <p>
        If you have any questions, our team is here to help at
        <a href="mailto:{{support_email}}">{{support_email}}</a>.
      </p>

      <p>Welcome aboard!<br />The Crowd Conscious Team</p>
    </div>

    <div
      style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px; text-align: center; color: #6c757d; font-size: 14px;"
    >
      <p>Crowd Conscious - Connecting communities for positive impact</p>
    </div>
  </body>
</html>
```

### Template: Community Join Request

**Subject:** New Member Application - {{community_name}}

**HTML:**

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>New Member Application</title>
  </head>
  <body
    style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;"
  >
    <div
      style="background: #28a745; color: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;"
    >
      <h1 style="margin: 0;">👋 New Member Application</h1>
    </div>

    <p>Hello community admin,</p>

    <p>
      <strong>{{applicant_name}}</strong> has applied to join
      <strong>{{community_name}}</strong>.
    </p>

    <div
      style="background: #f8f9fa; padding: 15px; border-radius: 6px; margin: 20px 0;"
    >
      <h3 style="margin-top: 0;">Application Message:</h3>
      <p style="font-style: italic;">"{{application_message}}"</p>
    </div>

    <div style="text-align: center; margin: 30px 0;">
      <a
        href="{{review_url}}"
        style="background: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;"
        >Review Application</a
      >
    </div>

    <p>
      You can approve or reject this application from your community management
      dashboard.
    </p>
  </body>
</html>
```

### Template: Monthly Impact Report

**Subject:** Your {{report_month}} {{report_year}} Impact Report

**HTML:**

```html
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Monthly Impact Report</title>
  </head>
  <body
    style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;"
  >
    <div
      style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; text-align: center; margin-bottom: 30px;"
    >
      <h1 style="margin: 0; font-size: 28px;">
        📊 Your {{report_month}} Impact Report
      </h1>
      <p style="margin: 10px 0 0 0; font-size: 16px;">
        {{user_name}}, here's your community impact summary
      </p>
    </div>

    <div
      style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin: 30px 0;"
    >
      <div
        style="background: #e3f2fd; padding: 20px; border-radius: 8px; text-align: center;"
      >
        <div style="font-size: 32px; font-weight: bold; color: #1976d2;">
          {{communities_joined}}
        </div>
        <div style="color: #424242;">Communities Joined</div>
      </div>
      <div
        style="background: #e8f5e8; padding: 20px; border-radius: 8px; text-align: center;"
      >
        <div style="font-size: 32px; font-weight: bold; color: #388e3c;">
          {{actions_participated}}
        </div>
        <div style="color: #424242;">Actions Participated</div>
      </div>
      <div
        style="background: #fff3e0; padding: 20px; border-radius: 8px; text-align: center;"
      >
        <div style="font-size: 32px; font-weight: bold; color: #f57c00;">
          {{impact_points}}
        </div>
        <div style="color: #424242;">Impact Points Earned</div>
      </div>
      <div
        style="background: #fce4ec; padding: 20px; border-radius: 8px; text-align: center;"
      >
        <div style="font-size: 32px; font-weight: bold; color: #c2185b;">
          {{beneficiaries_reached}}
        </div>
        <div style="color: #424242;">People Reached</div>
      </div>
    </div>

    {{#if top_community}}
    <div
      style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;"
    >
      <h3 style="margin-top: 0; color: #495057;">🏆 Top Community</h3>
      <p>
        You were most active in <strong>{{top_community}}</strong> this month!
      </p>
    </div>
    {{/if}}

    <div
      style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;"
    >
      <h3 style="margin-top: 0; color: #495057;">✨ Your Highlights</h3>
      <ul>
        {{#each personal_highlights}}
        <li>{{this}}</li>
        {{/each}}
      </ul>
    </div>

    {{#if upcoming_actions}}
    <div
      style="background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 20px 0;"
    >
      <h3 style="margin-top: 0; color: #1976d2;">📅 Upcoming Actions</h3>
      {{#each upcoming_actions}}
      <div
        style="border-bottom: 1px solid #bbdefb; padding: 10px 0; margin-bottom: 10px;"
      >
        <strong>{{title}}</strong><br />
        <small>{{date}} • {{community}}</small>
      </div>
      {{/each}}
    </div>
    {{/if}}

    <div style="text-align: center; margin: 30px 0;">
      <a
        href="{{dashboard_url}}"
        style="background: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;"
        >View Dashboard</a
      >
    </div>

    <div
      style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px; text-align: center; color: #6c757d; font-size: 12px;"
    >
      <p>
        Thank you for being part of our community!
        <a href="{{unsubscribe_url}}">Unsubscribe</a>
      </p>
    </div>
  </body>
</html>
```

## 5. Cron Job Setup (Vercel)

Create `vercel.json` in project root:

```json
{
  "crons": [
    {
      "path": "/api/cron/monthly-reports",
      "schedule": "0 9 1 * *"
    }
  ]
}
```

## 6. Testing

Test emails with the debug endpoint:

```bash
# Test welcome email
curl -X POST http://localhost:3000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"type": "welcome", "email": "test@example.com", "userName": "Test User"}'

# Preview monthly report
curl "http://localhost:3000/api/reports/monthly-impact?userId=USER_ID&month=12&year=2024"
```

## 7. Email Templates Copy

Save the HTML templates above in SendGrid and copy the template IDs to your environment variables.

## 8. Production Deployment

1. Set all environment variables in Vercel dashboard
2. Verify SendGrid domain authentication
3. Test cron job functionality
4. Monitor email delivery rates

That's it! Your comprehensive email system is now ready. 🎉
