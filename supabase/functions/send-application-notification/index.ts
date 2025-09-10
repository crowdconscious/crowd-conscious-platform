import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { Resend } from 'npm:resend@2.0.0';
import { render } from 'npm:@react-email/components@0.0.22';
import React from 'npm:react@18.2.0';
import { ApplicationNotificationEmail } from './_templates/notification-email.tsx';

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
    const { application_id } = await req.json();

    if (!application_id) {
      throw new Error('application_id is required');
    }

    console.log(`Processing notification for application: ${application_id}`);

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    // 1. Fetch application details
    const { data: application, error: appError } = await supabaseAdmin
      .from('certification_applications')
      .select(`
        id,
        application_message,
        business_locations ( name ),
        certifications ( name ),
        applicant_profiles:profiles!certification_applications_applicant_id_fkey ( full_name )
      `)
      .eq('id', application_id)
      .single();

    if (appError) {
      console.error('Error fetching application details:', appError);
      throw appError;
    }

    if (!application) {
      throw new Error(`Application with ID ${application_id} not found.`);
    }

    console.log('Application details fetched successfully.');

    // 2. Fetch admin user emails
    const { data: admins, error: adminError } = await supabaseAdmin
      .from('user_roles')
      .select('profiles ( email )')
      .eq('role', 'admin');

    if (adminError) {
      console.error('Error fetching admin users:', adminError);
      throw adminError;
    }
    
    const adminEmails = admins
      ?.map(admin => admin.profiles?.email)
      .filter((email): email is string => !!email);

    if (!adminEmails || adminEmails.length === 0) {
      console.warn('No admin users found to send notification to. Skipping email.');
      return new Response(JSON.stringify({ message: 'No admins to notify' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    console.log(`Found ${adminEmails.length} admin(s) to notify: ${adminEmails.join(', ')}`);

    // 3. Render and send email
    const appUrl = Deno.env.get('SUPABASE_URL')?.replace(`.${Deno.env.get('SUPABASE_PROJECT_REF')}.`, `.${Deno.env.get('SUPABASE_PROJECT_REF')}.dev.`);
    const adminDashboardUrl = `${appUrl}/admin`;
    
    const emailHtml = render(
      React.createElement(ApplicationNotificationEmail, {
        applicationId: application.id,
        businessName: application.business_locations?.name || 'N/A',
        certificationName: application.certifications?.name || 'N/A',
        applicantName: application.applicant_profiles?.full_name || 'N/A',
        applicationMessage: application.application_message || undefined,
        adminDashboardUrl,
      })
    );

    const { data: sendData, error: sendError } = await resend.emails.send({
      from: 'Crowd Conscious <notifications@crowdconscious.app>',
      to: adminEmails,
      subject: `New Certification Application: ${application.business_locations?.name}`,
      html: emailHtml,
    });

    if (sendError) {
      console.error('Error sending email via Resend:', sendError);
      throw sendError;
    }

    console.log('Email sent successfully!', sendData);

    return new Response(JSON.stringify({ message: 'Notification sent successfully' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in send-application-notification function:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
