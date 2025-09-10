import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CheckItem {
  id: string;
  title: string;
  status: 'ok' | 'warn' | 'info' | 'error';
  message?: string;
  actionUrl?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      { auth: { persistSession: false } }
    );

    const checks: CheckItem[] = [];

    // 1) Secrets presence
    const secretsToCheck = [
      { name: 'RESEND_API_KEY', label: 'Resend API key' },
      { name: 'STRIPE_SECRET_KEY', label: 'Stripe secret key' },
      { name: 'GOOGLE_MAPS_API_KEY', label: 'Google Maps API key' },
    ];

    for (const s of secretsToCheck) {
      const present = !!Deno.env.get(s.name);
      checks.push({
        id: `secret-${s.name.toLowerCase()}`,
        title: `${s.label} configured`,
        status: present ? 'ok' : 'warn',
        message: present
          ? `${s.label} is set.`
          : `${s.label} is missing. Set it in Supabase Functions > Secrets to avoid leaking keys in the client.`,
        actionUrl: 'https://supabase.com/dashboard/project/dxgkksyyrrwiuiyawuxg/settings/functions',
      });
    }

    // 2) Storage buckets visibility
    const { data: buckets, error: bucketsError } = await supabaseAdmin.storage.listBuckets();
    if (!bucketsError && buckets) {
      const generallySafePublic = new Set(['profile-images', 'event-flyers', 'business-logos']);
      for (const b of buckets) {
        if (b.public) {
          const safe = generallySafePublic.has(b.id);
          checks.push({
            id: `bucket-${b.id}`,
            title: `Bucket "${b.id}" is public`,
            status: safe ? 'info' : 'warn',
            message: safe
              ? 'Public bucket is typical for assets (avatars, flyers, logos). Ensure no sensitive data is stored here.'
              : 'Review if this bucket should be public. Consider making it private and using signed URLs/RLS.',
            actionUrl: 'https://supabase.com/dashboard/project/dxgkksyyrrwiuiyawuxg/storage/buckets',
          });
        } else {
          checks.push({
            id: `bucket-${b.id}`,
            title: `Bucket "${b.id}" is private`,
            status: 'ok',
            message: 'Private buckets are safer for sensitive files. Use signed URLs to grant access when needed.',
            actionUrl: 'https://supabase.com/dashboard/project/dxgkksyyrrwiuiyawuxg/storage/buckets',
          });
        }
      }
    } else if (bucketsError) {
      checks.push({
        id: 'buckets-fetch',
        title: 'Could not inspect storage buckets',
        status: 'error',
        message: bucketsError.message,
      });
    }

    // 3) Surface known linter warning (static hint)
    checks.push({
      id: 'lint-extensions-in-public',
      title: 'Extensions installed in public schema',
      status: 'warn',
      message:
        'The linter flagged extensions in the public schema. Move extensions to a dedicated schema to reduce attack surface.',
      actionUrl:
        'https://supabase.com/docs/guides/database/database-linter?lint=0014_extension_in_public',
    });

    return new Response(
      JSON.stringify({ checks }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (e) {
    console.error('security-checks error', e);
    return new Response(
      JSON.stringify({ error: String(e) }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
