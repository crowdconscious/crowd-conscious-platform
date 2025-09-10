-- Fix: Re-run migration without IF NOT EXISTS for policies

-- 1) Triggers for scoring and publishing
DROP TRIGGER IF EXISTS trg_update_app_score_ins ON public.certification_application_answers;
DROP TRIGGER IF EXISTS trg_update_app_score_upd ON public.certification_application_answers;
DROP TRIGGER IF EXISTS trg_update_app_score_del ON public.certification_application_answers;
CREATE TRIGGER trg_update_app_score_ins
AFTER INSERT ON public.certification_application_answers
FOR EACH ROW EXECUTE FUNCTION public.update_application_score_trigger();
CREATE TRIGGER trg_update_app_score_upd
AFTER UPDATE ON public.certification_application_answers
FOR EACH ROW EXECUTE FUNCTION public.update_application_score_trigger();
CREATE TRIGGER trg_update_app_score_del
AFTER DELETE ON public.certification_application_answers
FOR EACH ROW EXECUTE FUNCTION public.update_application_score_trigger();

DROP TRIGGER IF EXISTS trg_validate_min_collaborators ON public.certifications;
DROP TRIGGER IF EXISTS trg_handle_certification_publish ON public.certifications;
CREATE TRIGGER trg_validate_min_collaborators
BEFORE UPDATE ON public.certifications
FOR EACH ROW EXECUTE FUNCTION public.validate_min_collaborators_on_publish();
CREATE TRIGGER trg_handle_certification_publish
AFTER UPDATE ON public.certifications
FOR EACH ROW EXECUTE FUNCTION public.handle_certification_publish();

-- 2) Helper function
CREATE OR REPLACE FUNCTION public.is_cert_collaborator_or_creator(p_user_id uuid, p_cert_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COALESCE(
    (SELECT true FROM public.certifications c
      WHERE c.id = p_cert_id AND (c.created_by = p_user_id OR EXISTS (
        SELECT 1 FROM public.certification_collaborators cc
        WHERE cc.certification_id = c.id AND cc.user_id = p_user_id
      ))
    ), false);
$$;

-- 3) Policies for collaborator editing
DROP POLICY IF EXISTS "Collaborators can update certifications" ON public.certifications;
CREATE POLICY "Collaborators can update certifications"
ON public.certifications
FOR UPDATE
USING (public.is_cert_collaborator_or_creator(auth.uid(), id))
WITH CHECK (public.is_cert_collaborator_or_creator(auth.uid(), id));

DROP POLICY IF EXISTS "Collaborators manage questionnaires" ON public.certification_questionnaires;
CREATE POLICY "Collaborators manage questionnaires"
ON public.certification_questionnaires
FOR ALL
USING (
  public.is_cert_collaborator_or_creator(
    auth.uid(), certification_questionnaires.certification_id
  )
)
WITH CHECK (
  public.is_cert_collaborator_or_creator(
    auth.uid(), certification_questionnaires.certification_id
  )
);

DROP POLICY IF EXISTS "Collaborators manage questions" ON public.certification_questions;
CREATE POLICY "Collaborators manage questions"
ON public.certification_questions
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.certification_questionnaires q
    WHERE q.id = certification_questions.questionnaire_id
      AND public.is_cert_collaborator_or_creator(auth.uid(), q.certification_id)
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.certification_questionnaires q
    WHERE q.id = certification_questions.questionnaire_id
      AND public.is_cert_collaborator_or_creator(auth.uid(), q.certification_id)
  )
);

DROP POLICY IF EXISTS "Collaborators manage question options" ON public.certification_question_options;
CREATE POLICY "Collaborators manage question options"
ON public.certification_question_options
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.certification_questions qq
    JOIN public.certification_questionnaires q ON q.id = qq.questionnaire_id
    WHERE qq.id = certification_question_options.question_id
      AND public.is_cert_collaborator_or_creator(auth.uid(), q.certification_id)
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.certification_questions qq
    JOIN public.certification_questionnaires q ON q.id = qq.questionnaire_id
    WHERE qq.id = certification_question_options.question_id
      AND public.is_cert_collaborator_or_creator(auth.uid(), q.certification_id)
  )
);

DROP POLICY IF EXISTS "Collaborators can add collaborators" ON public.certification_collaborators;
CREATE POLICY "Collaborators can add collaborators"
ON public.certification_collaborators
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.certifications c
    WHERE c.id = certification_collaborators.certification_id
      AND public.is_cert_collaborator_or_creator(auth.uid(), c.id)
  )
);

-- 4) Invite links table and policies
CREATE TABLE IF NOT EXISTS public.certification_invite_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  certification_id uuid NOT NULL REFERENCES public.certifications(id) ON DELETE CASCADE,
  token text NOT NULL UNIQUE DEFAULT public.generate_link_token(),
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.certification_invite_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view active invite links" ON public.certification_invite_links;
CREATE POLICY "Anyone can view active invite links"
ON public.certification_invite_links
FOR SELECT
USING (is_active = true);

DROP POLICY IF EXISTS "Creator manages invite links" ON public.certification_invite_links;
CREATE POLICY "Creator manages invite links"
ON public.certification_invite_links
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.certifications c
    WHERE c.id = certification_invite_links.certification_id
      AND c.created_by = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.certifications c
    WHERE c.id = certification_invite_links.certification_id
      AND c.created_by = auth.uid()
  )
);

-- 5) Collaboration requests table and policies
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type WHERE typname = 'collaboration_request_status'
  ) THEN
    CREATE TYPE public.collaboration_request_status AS ENUM ('pending','approved','rejected');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.certification_collaboration_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  certification_id uuid NOT NULL REFERENCES public.certifications(id) ON DELETE CASCADE,
  requester_id uuid NOT NULL,
  status public.collaboration_request_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_by uuid NULL,
  decided_at timestamptz NULL
);
ALTER TABLE public.certification_collaboration_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can create collaboration requests" ON public.certification_collaboration_requests;
CREATE POLICY "Users can create collaboration requests"
ON public.certification_collaboration_requests
FOR INSERT
WITH CHECK (requester_id = auth.uid());

DROP POLICY IF EXISTS "View collaboration requests" ON public.certification_collaboration_requests;
CREATE POLICY "View collaboration requests"
ON public.certification_collaboration_requests
FOR SELECT
USING (
  requester_id = auth.uid()
  OR public.is_cert_collaborator_or_creator(auth.uid(), certification_id)
);

DROP POLICY IF EXISTS "Creator can decide collaboration requests" ON public.certification_collaboration_requests;
CREATE POLICY "Creator can decide collaboration requests"
ON public.certification_collaboration_requests
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.certifications c
    WHERE c.id = certification_collaboration_requests.certification_id
      AND c.created_by = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.certifications c
    WHERE c.id = certification_collaboration_requests.certification_id
      AND c.created_by = auth.uid()
  )
);

-- 6) Indexes
CREATE INDEX IF NOT EXISTS idx_cert_collaborators_cert_user ON public.certification_collaborators(certification_id, user_id);
CREATE INDEX IF NOT EXISTS idx_cqr_cert ON public.certification_collaboration_requests(certification_id);
CREATE INDEX IF NOT EXISTS idx_cil_token ON public.certification_invite_links(token);

-- 7) Profile search RPC (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.search_profiles(p_query text)
RETURNS TABLE(id uuid, full_name text, email text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT p.id, p.full_name, p.email
  FROM public.profiles p
  WHERE (
    p.full_name ILIKE '%' || p_query || '%'
    OR p.email ILIKE '%' || p_query || '%'
  )
  ORDER BY p.full_name NULLS LAST, p.email NULLS LAST
  LIMIT 10;
$$;