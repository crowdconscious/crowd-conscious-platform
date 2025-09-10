-- Performance indexes (safe, idempotent)
BEGIN;

-- Map fetch: only approved businesses with coordinates
CREATE INDEX IF NOT EXISTS idx_bl_status_geo 
  ON public.business_locations (status, latitude, longitude)
  WHERE status = 'approved' AND latitude IS NOT NULL AND longitude IS NOT NULL;

-- Membership lookups
CREATE INDEX IF NOT EXISTS idx_bm_business_user ON public.business_members (business_id, user_id);
CREATE INDEX IF NOT EXISTS idx_bm_business_status ON public.business_members (business_id, status);

-- Event attendance
CREATE INDEX IF NOT EXISTS idx_ea_event_user ON public.event_attendees (event_id, user_id);

-- Events by business and status/date
CREATE INDEX IF NOT EXISTS idx_ce_business_status_date ON public.community_events (business_id, status, event_date);

-- Polls by business and flags
CREATE INDEX IF NOT EXISTS idx_cp_business_active_org ON public.community_polls (business_id, is_active, is_organization_poll);

-- Anonymous responses/registrations
CREATE INDEX IF NOT EXISTS idx_apr_poll ON public.anonymous_poll_responses (poll_id);
CREATE INDEX IF NOT EXISTS idx_aer_event ON public.anonymous_event_registrations (event_id);

COMMIT;