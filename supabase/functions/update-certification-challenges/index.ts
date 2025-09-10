
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function handleFailedChallenge(supabaseAdmin: SupabaseClient, challenge: any) {
    console.log(`Challenge ${challenge.id} has expired and is now FAILED.`);

    // Use a transaction to ensure all or nothing
    const { error: transactionError } = await supabaseAdmin.rpc('handle_failed_challenge', {
        p_challenge_id: challenge.id,
        p_business_id: challenge.business_id,
        p_certification_id: challenge.certification_id,
        p_application_id: challenge.application_id,
    });
    
    if (transactionError) {
        console.error(`Transaction failed for challenge ${challenge.id}:`, transactionError);
        throw transactionError;
    }

    console.log(`Successfully processed failed challenge ${challenge.id}`);
}

async function processChallenge(supabaseAdmin: SupabaseClient, challenge: any) {
  if (!challenge.business_id) {
    console.error(`Skipping challenge ${challenge.id} because business_id is not found.`);
    return;
  }

  // Aggregate all interactions (authenticated + anonymous) within the window
  const { data: interactions, error: aggError } = await supabaseAdmin.rpc('get_business_interaction_count', {
    p_business_id: challenge.business_id,
    p_start_date: challenge.start_date,
    p_end_date: challenge.end_date,
  });

  if (aggError) {
    console.error(`Error aggregating interactions for challenge ${challenge.id}:`, aggError.message);
    return;
  }

  const totalInteractions = interactions || 0;

  // Update challenge interaction count
  await supabaseAdmin
    .from('certification_challenges')
    .update({ interaction_count: totalInteractions, updated_at: new Date().toISOString() })
    .eq('id', challenge.id);

  console.log(`Challenge ${challenge.id}: interactions updated to ${totalInteractions}`);

  // Rollover or fail logic
  const now = new Date();
  const endDate = new Date(challenge.end_date);

  if (now > endDate) {
    if (totalInteractions >= challenge.required_interactions) {
      // Period ended and goal met: roll window forward 30 days and reset count
      const newStart = new Date();
      const newEnd = new Date(newStart.getTime() + 30 * 24 * 60 * 60 * 1000);
      await supabaseAdmin
        .from('certification_challenges')
        .update({
          start_date: newStart.toISOString(),
          end_date: newEnd.toISOString(),
          interaction_count: 0,
          status: 'active',
          updated_at: new Date().toISOString(),
        })
        .eq('id', challenge.id);
      console.log(`Challenge ${challenge.id} rolled over to next period after meeting goal.`);
    } else {
      await handleFailedChallenge(supabaseAdmin, challenge);
    }
  } else if (totalInteractions >= challenge.required_interactions) {
    // Goal reached before end date: start a new 30-day window immediately
    const newStart = new Date();
    const newEnd = new Date(newStart.getTime() + 30 * 24 * 60 * 60 * 1000);
    await supabaseAdmin
      .from('certification_challenges')
      .update({
        start_date: newStart.toISOString(),
        end_date: newEnd.toISOString(),
        interaction_count: 0,
        status: 'active',
        updated_at: new Date().toISOString(),
      })
      .eq('id', challenge.id);
    console.log(`Challenge ${challenge.id} reached target and rolled over to a new period.`);
  }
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

    const { data: challenges, error: challengesError } = await supabaseAdmin
      .from('certification_challenges')
      .select('*, business_locations(owner_id)')
      .eq('status', 'active');

    if (challengesError) throw challengesError;

    console.log(`Found ${challenges.length} active challenges to process.`);
    await Promise.all(challenges.map(challenge => processChallenge(supabaseAdmin, challenge)));

    return new Response(JSON.stringify({ message: 'Certification challenges updated successfully.' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    console.error('Error processing certification challenges:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});
