
-- Drop ALL existing policies on these tables first
DROP POLICY IF EXISTS "Public can view active shareable links" ON public.shareable_links;
DROP POLICY IF EXISTS "Authenticated users can create shareable links" ON public.shareable_links;
DROP POLICY IF EXISTS "Creators can manage their shareable links" ON public.shareable_links;

DROP POLICY IF EXISTS "Public can view polls through shareable links" ON public.community_polls;
DROP POLICY IF EXISTS "Authenticated users can view all polls" ON public.community_polls;

DROP POLICY IF EXISTS "Public can view poll options" ON public.poll_options;
DROP POLICY IF EXISTS "Authenticated users can view all poll options" ON public.poll_options;

DROP POLICY IF EXISTS "Anyone can view anonymous poll responses" ON public.anonymous_poll_responses;
DROP POLICY IF EXISTS "Anyone can create anonymous poll responses" ON public.anonymous_poll_responses;

-- Enable RLS on tables that need public access for shared polls
ALTER TABLE public.shareable_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.poll_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anonymous_poll_responses ENABLE ROW LEVEL SECURITY;

-- Shareable links - allow public read access to active links
CREATE POLICY "Public can view active shareable links" 
  ON public.shareable_links 
  FOR SELECT 
  USING (is_active = true);

-- Community polls - allow public read access for polls that have active shareable links
CREATE POLICY "Public can view polls through shareable links" 
  ON public.community_polls 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.shareable_links 
      WHERE content_type = 'poll' 
      AND content_id = community_polls.id 
      AND is_active = true
    )
  );

-- Poll options - allow public read access for options of publicly shared polls
CREATE POLICY "Public can view poll options" 
  ON public.poll_options 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.community_polls cp
      JOIN public.shareable_links sl ON sl.content_id = cp.id
      WHERE cp.id = poll_options.poll_id
      AND sl.content_type = 'poll'
      AND sl.is_active = true
    )
  );

-- Anonymous poll responses - allow public read and insert
CREATE POLICY "Anyone can view anonymous poll responses" 
  ON public.anonymous_poll_responses 
  FOR SELECT 
  USING (true);

CREATE POLICY "Anyone can create anonymous poll responses" 
  ON public.anonymous_poll_responses 
  FOR INSERT 
  WITH CHECK (true);

-- Allow authenticated users to manage their own shareable links
CREATE POLICY "Authenticated users can create shareable links" 
  ON public.shareable_links 
  FOR INSERT 
  TO authenticated
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Creators can manage their shareable links" 
  ON public.shareable_links 
  FOR ALL 
  TO authenticated
  USING (created_by = auth.uid());

-- Allow authenticated users to view all polls (existing functionality)
CREATE POLICY "Authenticated users can view all polls" 
  ON public.community_polls 
  FOR SELECT 
  TO authenticated
  USING (true);

-- Allow authenticated users to view all poll options
CREATE POLICY "Authenticated users can view all poll options" 
  ON public.poll_options 
  FOR SELECT 
  TO authenticated
  USING (true);
