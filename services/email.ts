// Email service for sending confirmation emails
// This is a basic implementation that can be extended with SendGrid, Resend, or other providers

export interface EmailData {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface SponsorshipEmailData {
  brand: {
    email: string;
    companyName: string;
  };
  community: {
    email: string;
    name: string;
  };
  sponsorship: {
    amount: number;
    needTitle: string;
    needDescription: string;
    paymentIntentId: string;
  };
}

/**
 * Send email using configured email service
 */
export async function sendEmail(emailData: EmailData): Promise<boolean> {
  try {
    // TODO: Implement with your preferred email service
    // Examples:
    
    // SendGrid implementation:
    // const sgMail = require('@sendgrid/mail');
    // sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    // await sgMail.send(emailData);
    
    // Resend implementation:
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // await resend.emails.send(emailData);
    
    // For now, just log the email that would be sent
    console.log('📧 Email would be sent:', {
      to: emailData.to,
      subject: emailData.subject,
      // Don't log full HTML content in production
      preview: emailData.html.substring(0, 100) + '...',
    });
    
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}

/**
 * Send sponsorship confirmation email to brand
 */
export async function sendBrandConfirmationEmail(data: SponsorshipEmailData): Promise<boolean> {
  const emailData: EmailData = {
    to: data.brand.email,
    subject: `Sponsorship Confirmed - ${data.community.name}`,
    html: generateBrandConfirmationHTML(data),
    text: generateBrandConfirmationText(data),
  };
  
  return await sendEmail(emailData);
}

/**
 * Send sponsorship notification email to community
 */
export async function sendCommunityNotificationEmail(data: SponsorshipEmailData): Promise<boolean> {
  const emailData: EmailData = {
    to: data.community.email,
    subject: `New Sponsorship Received - ${data.sponsorship.needTitle}`,
    html: generateCommunityNotificationHTML(data),
    text: generateCommunityNotificationText(data),
  };
  
  return await sendEmail(emailData);
}

/**
 * Generate HTML template for brand confirmation email
 */
function generateBrandConfirmationHTML(data: SponsorshipEmailData): string {
  const amount = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(data.sponsorship.amount / 100);

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Sponsorship Confirmation</title>
      <style>
        body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #0EA5E9; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; }
        .footer { background: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; border: 1px solid #e5e7eb; border-top: none; }
        .amount { font-size: 24px; font-weight: bold; color: #0EA5E9; }
        .details { background: #f8fafc; padding: 20px; border-radius: 6px; margin: 20px 0; }
        .button { background: #0EA5E9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Sponsorship Confirmed!</h1>
        </div>
        
        <div class="content">
          <p>Dear ${data.brand.companyName},</p>
          
          <p>Thank you for your sponsorship! Your payment has been successfully processed and your contribution is making a real difference in the <strong>${data.community.name}</strong> community.</p>
          
          <div class="details">
            <h3>Sponsorship Details</h3>
            <p><strong>Community:</strong> ${data.community.name}</p>
            <p><strong>Need:</strong> ${data.sponsorship.needTitle}</p>
            <p><strong>Amount:</strong> <span class="amount">${amount}</span></p>
            <p><strong>Payment ID:</strong> ${data.sponsorship.paymentIntentId}</p>
          </div>
          
          <h3>What happens next?</h3>
          <ul>
            <li>The community will be notified of your sponsorship</li>
            <li>You'll receive updates on how your contribution is being used</li>
            <li>An impact report will be shared once the need is fulfilled</li>
            <li>Your sponsorship will be featured on the community page (if you opted in)</li>
          </ul>
          
          <p style="margin-top: 30px;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/brand-portal/sponsorships" class="button">View Your Sponsorships</a>
          </p>
        </div>
        
        <div class="footer">
          <p><small>This email confirms your sponsorship payment. Please keep this for your records. If you have any questions, please contact our support team.</small></p>
          <p><small>Crowd Conscious - Connecting brands with communities for positive impact</small></p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Generate plain text template for brand confirmation email
 */
function generateBrandConfirmationText(data: SponsorshipEmailData): string {
  const amount = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(data.sponsorship.amount / 100);

  return `
🎉 Sponsorship Confirmed!

Dear ${data.brand.companyName},

Thank you for your sponsorship! Your payment has been successfully processed and your contribution is making a real difference in the ${data.community.name} community.

SPONSORSHIP DETAILS:
- Community: ${data.community.name}
- Need: ${data.sponsorship.needTitle}
- Amount: ${amount}
- Payment ID: ${data.sponsorship.paymentIntentId}

What happens next?
- The community will be notified of your sponsorship
- You'll receive updates on how your contribution is being used
- An impact report will be shared once the need is fulfilled
- Your sponsorship will be featured on the community page (if you opted in)

View your sponsorships: ${process.env.NEXT_PUBLIC_APP_URL}/brand-portal/sponsorships

This email confirms your sponsorship payment. Please keep this for your records.

Crowd Conscious - Connecting brands with communities for positive impact
  `;
}

/**
 * Generate HTML template for community notification email
 */
function generateCommunityNotificationHTML(data: SponsorshipEmailData): string {
  const amount = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(data.sponsorship.amount / 100);

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Sponsorship Received</title>
      <style>
        body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #10B981; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; }
        .footer { background: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; border: 1px solid #e5e7eb; border-top: none; }
        .amount { font-size: 24px; font-weight: bold; color: #10B981; }
        .details { background: #f0fdf4; padding: 20px; border-radius: 6px; margin: 20px 0; }
        .button { background: #10B981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>💚 New Sponsorship Received!</h1>
        </div>
        
        <div class="content">
          <p>Great news for ${data.community.name}!</p>
          
          <p>You've received a new sponsorship from <strong>${data.brand.companyName}</strong> for your community need.</p>
          
          <div class="details">
            <h3>Sponsorship Details</h3>
            <p><strong>Sponsor:</strong> ${data.brand.companyName}</p>
            <p><strong>Need:</strong> ${data.sponsorship.needTitle}</p>
            <p><strong>Amount Received:</strong> <span class="amount">${amount}</span></p>
          </div>
          
          <p><strong>Need Description:</strong></p>
          <p style="background: #f8fafc; padding: 15px; border-radius: 6px; font-style: italic;">
            "${data.sponsorship.needDescription}"
          </p>
          
          <h3>What's next?</h3>
          <ul>
            <li>The funds are now available for your community need</li>
            <li>Keep the sponsor updated on your progress</li>
            <li>Share an impact report once the need is fulfilled</li>
            <li>Consider thanking the sponsor publicly (with their permission)</li>
          </ul>
          
          <p style="margin-top: 30px;">
            <a href="${process.env.NEXT_PUBLIC_APP_URL}/communities/${data.community.name}" class="button">View Community Dashboard</a>
          </p>
        </div>
        
        <div class="footer">
          <p><small>This sponsorship helps your community achieve its goals. Make sure to use the funds responsibly and keep your sponsors informed of your progress.</small></p>
          <p><small>Crowd Conscious - Connecting brands with communities for positive impact</small></p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Generate plain text template for community notification email
 */
function generateCommunityNotificationText(data: SponsorshipEmailData): string {
  const amount = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(data.sponsorship.amount / 100);

  return `
💚 New Sponsorship Received!

Great news for ${data.community.name}!

You've received a new sponsorship from ${data.brand.companyName} for your community need.

SPONSORSHIP DETAILS:
- Sponsor: ${data.brand.companyName}
- Need: ${data.sponsorship.needTitle}
- Amount Received: ${amount}

Need Description: "${data.sponsorship.needDescription}"

What's next?
- The funds are now available for your community need
- Keep the sponsor updated on your progress
- Share an impact report once the need is fulfilled
- Consider thanking the sponsor publicly (with their permission)

View your community dashboard: ${process.env.NEXT_PUBLIC_APP_URL}/communities/${data.community.name}

This sponsorship helps your community achieve its goals. Make sure to use the funds responsibly and keep your sponsors informed of your progress.

Crowd Conscious - Connecting brands with communities for positive impact
  `;
}


