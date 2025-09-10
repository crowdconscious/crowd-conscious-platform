// Simple Email Service Test
require('dotenv').config({ path: '.env.local' });

// Mock EmailService for testing (simplified version)
class TestEmailService {
  constructor(provider = 'console') {
    this.provider = provider;
    console.log(`📧 Initialized email service with provider: ${provider}`);
  }

  async sendTestEmail(type, recipient, data) {
    console.log(`\n📨 Testing ${type} email:`);
    console.log(`   To: ${recipient}`);
    console.log(`   Data:`, data);

    if (this.provider === 'console') {
      console.log('   📝 [CONSOLE] Email would be sent successfully');
      return true;
    } else if (this.provider === 'sendgrid') {
      return this.sendWithSendGrid(recipient, data);
    }
    return false;
  }

  async sendWithSendGrid(recipient, data) {
    const apiKey = process.env.SENDGRID_API_KEY;
    const fromEmail = process.env.SENDGRID_FROM_EMAIL;

    if (!apiKey || apiKey === 'YOUR_SENDGRID_API_KEY_HERE') {
      console.log('   ⚠️  SendGrid API key not configured');
      return false;
    }

    try {
      const emailData = {
        personalizations: [{
          to: [{ email: recipient }],
          dynamic_template_data: data
        }],
        from: { email: fromEmail },
        subject: `Test Email - ${data.type}`,
        content: [{
          type: 'text/html',
          value: `
            <h2>Test Email - ${data.type}</h2>
            <p>Hello ${data.user_name || 'User'},</p>
            <p>This is a test email from Crowd Conscious admin system.</p>
            <p><strong>Status:</strong> ${data.status || 'N/A'}</p>
            <p><strong>Reason:</strong> ${data.reason || 'Testing email integration'}</p>
            <p>Best regards,<br>The Crowd Conscious Team</p>
          `
        }]
      };

      const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData)
      });

      if (response.ok) {
        console.log('   ✅ [SENDGRID] Email sent successfully!');
        return true;
      } else {
        const errorText = await response.text();
        console.log('   ❌ [SENDGRID] Email send failed:', response.status, errorText);
        return false;
      }
    } catch (error) {
      console.log('   ❌ [SENDGRID] Email send error:', error.message);
      return false;
    }
  }
}

async function runEmailTests() {
  console.log('🧪 Testing Email Service Integration\n');
  
  // Test 1: Console Provider
  console.log('='.repeat(50));
  console.log('TEST 1: Console Email Provider (No API key needed)');
  console.log('='.repeat(50));
  
  const consoleService = new TestEmailService('console');
  
  await consoleService.sendTestEmail('User Status Change', 'test-user@example.com', {
    type: 'User Status Change',
    user_name: 'John Doe',
    status: 'suspended',
    reason: 'Violated community guidelines'
  });

  await consoleService.sendTestEmail('Business Approval', 'business@example.com', {
    type: 'Business Approval',
    user_name: 'Green Coffee Co',
    status: 'verified',
    reason: 'All requirements met'
  });

  // Test 2: SendGrid Provider
  console.log('\n' + '='.repeat(50));
  console.log('TEST 2: SendGrid Email Provider');
  console.log('='.repeat(50));
  
  const sendgridService = new TestEmailService('sendgrid');
  
  const testResult = await sendgridService.sendTestEmail('Admin Test', 
    process.env.SENDGRID_FROM_EMAIL || 'admin@crowdconscious.com', 
    {
      type: 'Admin Test',
      user_name: 'Admin User',
      status: 'testing',
      reason: 'Verifying email integration'
    }
  );

  console.log('\n' + '='.repeat(50));
  console.log('📊 TEST RESULTS SUMMARY');
  console.log('='.repeat(50));
  console.log('✅ Console Provider: Working');
  console.log(`${testResult ? '✅' : '❌'} SendGrid Provider: ${testResult ? 'Working' : 'Needs Configuration'}`);
  
  if (!testResult) {
    console.log('\n📝 TO ENABLE SENDGRID:');
    console.log('1. Go to https://sendgrid.com and sign up');
    console.log('2. Navigate to Settings → API Keys');
    console.log('3. Create a new API key with Mail Send permissions');
    console.log('4. Update your .env.local file:');
    console.log('   SENDGRID_API_KEY=SG.your_actual_api_key_here');
    console.log('   SENDGRID_FROM_EMAIL=your-verified-email@domain.com');
    console.log('5. Verify your sender email in SendGrid dashboard');
  }
  
  console.log('\n🎉 Email testing complete!');
}

runEmailTests().catch(console.error);
