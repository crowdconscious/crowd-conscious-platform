-- Add certification_id to community_events to persist selected certification
ALTER TABLE public.community_events
ADD COLUMN IF NOT EXISTS certification_id uuid
REFERENCES public.certifications(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_community_events_certification_id
ON public.community_events (certification_id);