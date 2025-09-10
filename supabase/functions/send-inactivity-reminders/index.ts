
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { Resend } from "npm:resend@4.0.0";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    console.log('Starting inactivity reminder process...')

    // Calculate the date 25 days ago (5 days before the 30-day deletion threshold)
    const twentyFiveDaysAgo = new Date()
    twentyFiveDaysAgo.setDate(twentyFiveDaysAgo.getDate() - 25)

    // Calculate 24 days ago to avoid sending multiple reminders
    const twentyFourDaysAgo = new Date()
    twentyFourDaysAgo.setDate(twentyFourDaysAgo.getDate() - 24)

    // Get all users from auth
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()
    
    if (authError) {
      console.error('Error fetching auth users:', authError)
      throw authError
    }

    const reminderUserIds: string[] = []
    
    // Filter users who were last active exactly 25 days ago (within 24-hour window)
    authUsers.users.forEach(user => {
      const lastSignIn = user.last_sign_in_at ? new Date(user.last_sign_in_at) : new Date(user.created_at)
      
      if (lastSignIn <= twentyFiveDaysAgo && lastSignIn > twentyFourDaysAgo) {
        reminderUserIds.push(user.id)
      }
    })

    console.log(`Found ${reminderUserIds.length} users to send reminders to`)

    if (reminderUserIds.length > 0) {
      // Get profiles for these users to get their email addresses and names
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', reminderUserIds)
        .is('deleted_at', null) // Only send to non-deleted users

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError)
        throw profilesError
      }

      const emailsSent = []

      // Send reminder emails
      for (const profile of profiles || []) {
        if (profile.email) {
          try {
            const { data, error } = await resend.emails.send({
              from: 'Crowd Conscious <comunidad@crowdconscious.app>',
              to: [profile.email],
              subject: 'Your Crowd Conscious account will be removed soon - Take action now! 🚨',
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                  <h1 style="color: #e11d48; text-align: center;">We Miss You! 😢</h1>
                  
                  <p>Hi ${profile.full_name || 'Community Member'},</p>
                  
                  <p>We noticed you haven't been active on Crowd Conscious for a while. Your account will be <strong>automatically removed in 5 days</strong> due to inactivity.</p>
                  
                  <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; margin: 20px 0;">
                    <h3 style="color: #dc2626; margin: 0 0 10px 0;">⚠️ Action Required</h3>
                    <p style="margin: 0;">To keep your account active, simply log in and participate in our community within the next 5 days.</p>
                  </div>
                  
                  <div style="text-align: center; margin: 30px 0;">
                    <a href="https://crowdconscious.app/login" 
                       style="background-color: #16a34a; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                      Log In Now
                    </a>
                  </div>
                  
                  <h3 style="color: #16a34a;">What you can do to stay active:</h3>
                  <ul>
                    <li>🗳️ Participate in community polls</li>
                    <li>📅 Join or create events</li>
                    <li>💬 Engage with community posts</li>
                    <li>⭐ Leave feedback for businesses</li>
                    <li>🏢 Apply for business certifications</li>
                  </ul>
                  
                  <p>Your participation helps build a stronger, more sustainable community. We hope to see you back soon!</p>
                  
                  <p style="color: #666; font-size: 14px; margin-top: 30px;">
                    If you no longer wish to be part of our community, no action is needed - your account will be automatically removed.
                  </p>
                  
                  <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
                  
                  <p style="color: #666; font-size: 12px; text-align: center;">
                    This is an automated message from Crowd Conscious.<br>
                    Building sustainable communities together 🌱
                  </p>
                </div>
              `,
            });

            if (error) {
              console.error(`Error sending email to ${profile.email}:`, error);
            } else {
              console.log(`Reminder email sent to ${profile.email}`);
              emailsSent.push({ userId: profile.id, email: profile.email });
            }

            // Add delay between emails to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 1000));

          } catch (emailError) {
            console.error(`Error sending email to ${profile.email}:`, emailError);
          }
        }
      }

      console.log(`Successfully sent ${emailsSent.length} reminder emails`)
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        remindersSent: reminderUserIds.length,
        message: `Inactivity reminders sent to ${reminderUserIds.length} users`
      }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Error in inactivity reminder function:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { 
          ...corsHeaders,
          'Content-Type': 'application/json' 
        },
        status: 500 
      }
    )
  }
})
