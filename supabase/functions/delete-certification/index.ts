import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
  const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  try {
    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    const { data: { user }, error: userErr } = await supabase.auth.getUser(token);
    if (userErr || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const { certificationId } = await req.json();
    if (!certificationId) {
      return new Response(JSON.stringify({ error: 'Missing certificationId' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Permission: admin or creator/collaborator
    let canDelete = false;
    const { data: isAdmin } = await supabase.rpc('has_role', { user_id: user.id, role_name: 'admin' as any });
    if (isAdmin === true) {
      canDelete = true;
    } else {
      const { data: canEdit } = await supabase.rpc('is_cert_collaborator_or_creator', { p_user_id: user.id, p_cert_id: certificationId });
      canDelete = !!canEdit;
    }
    if (!canDelete) {
      return new Response(JSON.stringify({ error: 'Forbidden' }), { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    // Collect media to delete from storage
    const { data: mediaRows, error: mediaErr } = await supabase
      .from('certification_media')
      .select('id, storage_bucket, path')
      .eq('certification_id', certificationId);
    if (mediaErr) throw mediaErr;

    // Delete storage files grouped by bucket
    const grouped: Record<string, string[]> = {};
    for (const row of mediaRows || []) {
      grouped[row.storage_bucket] ||= [];
      grouped[row.storage_bucket].push(row.path);
    }
    for (const [bucket, paths] of Object.entries(grouped)) {
      if (paths.length) {
        await supabase.storage.from(bucket).remove(paths);
      }
    }

    // Delete DB rows (order matters for references)
    // Questionnaire: options -> questions -> questionnaires
    const { data: questionnaires } = await supabase.from('certification_questionnaires').select('id').eq('certification_id', certificationId);
    const questionnaireIds = (questionnaires || []).map((q: any) => q.id);
    if (questionnaireIds.length) {
      const { data: questions } = await supabase.from('certification_questions').select('id').in('questionnaire_id', questionnaireIds);
      const questionIds = (questions || []).map((q: any) => q.id);
      if (questionIds.length) {
        await supabase.from('certification_question_options').delete().in('question_id', questionIds);
        await supabase.from('certification_questions').delete().in('id', questionIds);
      }
      await supabase.from('certification_questionnaires').delete().in('id', questionnaireIds);
    }

    await supabase.from('certification_media').delete().eq('certification_id', certificationId);
    await supabase.from('certification_metric_progress').delete().eq('certification_id', certificationId);
    await supabase.from('certification_metrics').delete().eq('certification_id', certificationId);
    await supabase.from('certification_versions').delete().eq('certification_id', certificationId);
    await supabase.from('certification_collaborators').delete().eq('certification_id', certificationId);
    await supabase.from('certification_invite_links').delete().eq('certification_id', certificationId);

    // Downstream relationships
    await supabase.from('business_certifications').delete().eq('certification_id', certificationId);
    await supabase.from('certification_challenges').delete().eq('certification_id', certificationId);
    await supabase.from('certification_applications').delete().eq('certification_id', certificationId);
    await supabase.from('certification_purchases').delete().eq('certification_id', certificationId);
    await supabase.from('certification_ownerships').delete().eq('certification_id', certificationId);

    // Finally delete the certification
    const { error: delCertErr } = await supabase.from('certifications').delete().eq('id', certificationId);
    if (delCertErr) throw delCertErr;

    return new Response(JSON.stringify({ success: true }), { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (e: any) {
    console.error('delete-certification error', e);
    return new Response(JSON.stringify({ error: e?.message || 'Unknown error' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
