
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { Resend } from 'npm:resend@2.0.0';
import { render } from 'npm:@react-email/render@0.0.12';
import React from 'npm:react@18.2.0';
import { ChallengeReminderEmail } from './_templates/challenge-reminder.tsx';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const resend = new Resend(Deno.env.get('RESEND_API_KEY'));

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { business_id, certification_id, source } = (await req.json().catch(() => ({}))) || {};

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // Fetch active challenges along with business and owner details
    const query = supabaseAdmin
      .from('certification_challenges')
      .select(`
        id,
        interaction_count,
        required_interactions,
        end_date,
        certifications!inner( name ),
        business_locations!inner( 
          id,
          name, 
          owner_id
        )
      `)
      .eq('status', 'active');

    if (business_id) {
      console.log(`Sending reminder for specific business: ${business_id} from source: ${source}`);
      query.eq('business_id', business_id);
    } else {
      console.log(`Sending reminders for all businesses from source: ${source}`);
    }

    if (certification_id) {
      console.log(`Filtering for certification: ${certification_id}`);
      query.eq('certification_id', certification_id);
    }

    const { data: challenges, error: challengesError } = await query;

    if (challengesError) throw challengesError;

    if (!challenges || challenges.length === 0) {
      const message = business_id
        ? `No active challenges found for the selected business and certification.`
        : 'No active challenges found. No reminder emails to send.';
      console.log(message);
      return new Response(JSON.stringify({ message }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    console.log(`Found ${challenges.length} active challenges. Preparing to send emails.`);

    // Fetch all unique owner profiles in one go
    const ownerIds = [...new Set(challenges.map(c => c.business_locations.owner_id).filter(id => id))];
    const { data: profiles, error: profilesError } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, email')
      .in('id', ownerIds);
    
    if (profilesError) throw profilesError;

    const profilesMap = new Map(profiles.map(p => [p.id, p]));
    
    const emailPromises = challenges.map(async (challenge) => {
      const business = challenge.business_locations;
      const ownerProfile = profilesMap.get(business.owner_id);

      if (!ownerProfile || !ownerProfile.email) {
        console.warn(`Skipping challenge ${challenge.id} for business ${business.name} because owner email is not found.`);
        return null;
      }

      const emailHtml = render(
        React.createElement(ChallengeReminderEmail, {
          ownerName: ownerProfile.full_name || 'Business Owner',
          businessName: business.name,
          certificationName: challenge.certifications.name,
          interactionCount: challenge.interaction_count,
          requiredInteractions: challenge.required_interactions,
          endDate: challenge.end_date,
        })
      );

      try {
        await resend.emails.send({
          from: 'Crowd Conscious <comunidad@crowdconscious.app>',
          to: [ownerProfile.email],
          subject: `Reminder: Your ${challenge.certifications.name} Challenge`,
          html: emailHtml,
        });
        console.log(`Email sent to ${ownerProfile.email} for challenge ${challenge.id}`);
      } catch (error) {
        console.error(`Failed to send email to ${ownerProfile.email} for challenge ${challenge.id}:`, error);
      }
    }).filter(Boolean);

    await Promise.all(emailPromises);

    const successMessage = business_id
      ? `Successfully processed reminder email for the selected business and certification.`
      : 'Weekly certification reminders sent successfully.';

    console.log(`Successfully processed reminder emails for ${challenges.length} challenges.`);

    return new Response(JSON.stringify({ message: successMessage }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error sending certification reminders:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
