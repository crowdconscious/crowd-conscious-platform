BEGIN;
REVOKE ALL ON public.mv_event_engagement FROM anon, authenticated;
REVOKE ALL ON public.mv_poll_option_counts FROM anon, authenticated;
REVOKE ALL ON public.mv_poll_text_counts FROM anon, authenticated;
COMMIT;