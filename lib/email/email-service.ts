// Email Service for Admin Notifications
// Supports multiple email providers (SendGrid, Mailgun, SMTP)

interface EmailProvider {
  send(email: EmailMessage): Promise<boolean>;
}

export interface EmailMessage {
  to: string | string[];
  from?: string;
  subject: string;
  html: string;
  text?: string;
  templateId?: string;
  templateData?: Record<string, any>;
}

// SendGrid Email Provider
class SendGridProvider implements EmailProvider {
  private apiKey: string;
  private fromEmail: string;

  constructor(apiKey: string, fromEmail: string) {
    this.apiKey = apiKey;
    this.fromEmail = fromEmail;
  }

  async send(email: EmailMessage): Promise<boolean> {
    try {
      const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          personalizations: [{
            to: Array.isArray(email.to) 
              ? email.to.map(addr => ({ email: addr }))
              : [{ email: email.to }],
            dynamic_template_data: email.templateData || {}
          }],
          from: { email: email.from || this.fromEmail },
          subject: email.subject,
          content: [{
            type: 'text/html',
            value: email.html || email.text || ''
          }]
        }),
      });

      if (response.ok) {
        console.log(`✅ [SendGrid] Email sent successfully to ${email.to}`);
        return true;
      } else {
        console.error('❌ [SendGrid] Email send failed:', response.status, await response.text());
        return false;
      }
    } catch (error) {
      console.error('❌ [SendGrid] Email send failed:', error);
      return false;
    }
  }
}

// Mailgun Email Provider
class MailgunProvider implements EmailProvider {
  private apiKey: string;
  private domain: string;
  private fromEmail: string;

  constructor(apiKey: string, domain: string, fromEmail: string) {
    this.apiKey = apiKey;
    this.domain = domain;
    this.fromEmail = fromEmail;
  }

  async send(email: EmailMessage): Promise<boolean> {
    try {
      const formData = new FormData();
      formData.append('from', email.from || this.fromEmail);
      formData.append('to', Array.isArray(email.to) ? email.to.join(',') : email.to);
      formData.append('subject', email.subject);
      formData.append('html', email.html);
      if (email.text) {
        formData.append('text', email.text);
      }

      const response = await fetch(`https://api.mailgun.net/v3/${this.domain}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${Buffer.from(`api:${this.apiKey}`).toString('base64')}`,
        },
        body: formData
      });

      return response.ok;
    } catch (error) {
      console.error('Mailgun email error:', error);
      return false;
    }
  }
}

// Console Email Provider (for development)
class ConsoleProvider implements EmailProvider {
  async send(email: EmailMessage): Promise<boolean> {
    console.log('📧 Email would be sent:', {
      to: email.to,
      from: email.from,
      subject: email.subject,
      html: email.html.substring(0, 100) + '...',
      templateData: email.templateData
    });
    return true;
  }
}

// Email Service Class
export class EmailService {
  private provider: EmailProvider;
  private templates: Map<string, EmailTemplate> = new Map();

  constructor(providerType: 'sendgrid' | 'mailgun' | 'console' = 'console') {
    switch (providerType) {
      case 'sendgrid':
        this.provider = new SendGridProvider(
          process.env.SENDGRID_API_KEY || '',
          process.env.SENDGRID_FROM_EMAIL || 'admin@crowdconscious.com'
        );
        break;
      case 'mailgun':
        this.provider = new MailgunProvider(
          process.env.MAILGUN_API_KEY || '',
          process.env.MAILGUN_DOMAIN || '',
          process.env.FROM_EMAIL || 'admin@crowdconscious.com'
        );
        break;
      default:
        this.provider = new ConsoleProvider();
    }

    this.initializeTemplates();
  }

  private initializeTemplates() {
    // User Status Change Template
    this.templates.set('user-status-change', {
      subject: 'Account Status Update - Crowd Conscious',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Account Status Update</h2>
          <p>Hello {{user_name}},</p>
          <p>Your account status has been updated to: <strong>{{status}}</strong></p>
          {{#if reason}}
          <p>Reason: {{reason}}</p>
          {{/if}}
          <p>If you have any questions, please contact our support team.</p>
          <p>Best regards,<br>The Crowd Conscious Team</p>
        </div>
      `
    });

    // Business Approval Template
    this.templates.set('business-approval', {
      subject: 'Business Application Update - Crowd Conscious',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Business Application Update</h2>
          <p>Hello {{business_name}},</p>
          <p>Your business application status has been updated to: <strong>{{status}}</strong></p>
          {{#if status_approved}}
          <p>🎉 Congratulations! Your business has been verified and is now live on our platform.</p>
          <p>You can now access all premium features and start connecting with conscious consumers.</p>
          {{/if}}
          {{#if status_rejected}}
          <p>Unfortunately, your application could not be approved at this time.</p>
          {{#if reason}}
          <p>Reason: {{reason}}</p>
          {{/if}}
          <p>You can resubmit your application after addressing the concerns mentioned above.</p>
          {{/if}}
          <p>Best regards,<br>The Crowd Conscious Team</p>
        </div>
      `
    });

    // Content Moderation Template
    this.templates.set('content-moderation', {
      subject: 'Content Moderation Notice - Crowd Conscious',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Content Moderation Notice</h2>
          <p>Hello {{user_name}},</p>
          <p>Your content "{{content_title}}" has been {{action}} by our moderation team.</p>
          {{#if reason}}
          <p>Reason: {{reason}}</p>
          {{/if}}
          <p>Please review our community guidelines to ensure future content complies with our policies.</p>
          <p>Best regards,<br>The Crowd Conscious Team</p>
        </div>
      `
    });

    // Admin Alert Template
    this.templates.set('admin-alert', {
      subject: 'Admin Alert - {{alert_type}} - Crowd Conscious',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #dc3545;">🚨 Admin Alert</h2>
          <p><strong>Alert Type:</strong> {{alert_type}}</p>
          <p><strong>Description:</strong> {{description}}</p>
          {{#if details}}
          <p><strong>Details:</strong></p>
          <ul>
            {{#each details}}
            <li>{{this}}</li>
            {{/each}}
          </ul>
          {{/if}}
          <p><strong>Action Required:</strong> {{action_required}}</p>
          <p><a href="{{dashboard_url}}" style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View in Admin Dashboard</a></p>
        </div>
      `
    });
  }

  async sendEmail(
    template: string, 
    to: string | string[], 
    data: Record<string, any> = {}
  ): Promise<boolean> {
    const emailTemplate = this.templates.get(template);
    if (!emailTemplate) {
      console.error(`Email template '${template}' not found`);
      return false;
    }

    const email: EmailMessage = {
      to,
      subject: this.renderTemplate(emailTemplate.subject, data),
      html: this.renderTemplate(emailTemplate.html, data),
      templateData: data
    };

    return await this.provider.send(email);
  }

  private renderTemplate(template: string, data: Record<string, any>): string {
    let rendered = template;
    
    // Simple template rendering (replace with Handlebars or similar for production)
    Object.keys(data).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      rendered = rendered.replace(regex, data[key] || '');
    });

    // Handle conditional blocks
    rendered = rendered.replace(/{{#if ([^}]+)}}([\s\S]*?){{\/if}}/g, (match, condition, content) => {
      return data[condition] ? content : '';
    });

    return rendered;
  }

  // Convenience methods for common admin notifications
  async notifyUserStatusChange(userEmail: string, userName: string, status: string, reason?: string) {
    return this.sendEmail('user-status-change', userEmail, {
      user_name: userName,
      status: status,
      reason: reason
    });
  }

  async notifyBusinessApproval(businessEmail: string, businessName: string, status: string, reason?: string) {
    return this.sendEmail('business-approval', businessEmail, {
      business_name: businessName,
      status: status,
      status_approved: status === 'verified',
      status_rejected: status === 'rejected',
      reason: reason
    });
  }

  async notifyContentModeration(userEmail: string, userName: string, contentTitle: string, action: string, reason?: string) {
    return this.sendEmail('content-moderation', userEmail, {
      user_name: userName,
      content_title: contentTitle,
      action: action,
      reason: reason
    });
  }

  async sendAdminAlert(adminEmails: string[], alertType: string, description: string, details?: string[], actionRequired?: string) {
    return this.sendEmail('admin-alert', adminEmails, {
      alert_type: alertType,
      description: description,
      details: details,
      action_required: actionRequired || 'Please review and take appropriate action',
      dashboard_url: `${process.env.NEXT_PUBLIC_APP_URL}/admin`
    });
  }
}

interface EmailTemplate {
  subject: string;
  html: string;
}

// Export singleton instance
export const emailService = new EmailService(
  (process.env.EMAIL_PROVIDER as 'sendgrid' | 'mailgun' | 'console') || 'console'
);
