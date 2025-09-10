
-- Fix RLS policies to address performance warnings (corrected version)

-- 1. Fix post_interactions RLS policies
DROP POLICY IF EXISTS "Anyone can view post interactions" ON public.post_interactions;
DROP POLICY IF EXISTS "Users can create their own interactions" ON public.post_interactions;
DROP POLICY IF EXISTS "Users can delete their own interactions" ON public.post_interactions;
DROP POLICY IF EXISTS "Users can view post interactions" ON public.post_interactions;
DROP POLICY IF EXISTS "Users can update their own interactions" ON public.post_interactions;

CREATE POLICY "Users can view post interactions" 
  ON public.post_interactions 
  FOR SELECT 
  TO authenticated
  USING (true);

CREATE POLICY "Users can create their own interactions" 
  ON public.post_interactions 
  FOR INSERT 
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own interactions" 
  ON public.post_interactions 
  FOR UPDATE 
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own interactions" 
  ON public.post_interactions 
  FOR DELETE 
  TO authenticated
  USING (user_id = auth.uid());

-- 2. Fix certification_applications RLS policies
DROP POLICY IF EXISTS "Business owners can view their applications" ON public.certification_applications;
DROP POLICY IF EXISTS "Business owners can create applications" ON public.certification_applications;
DROP POLICY IF EXISTS "Business owners can update their applications" ON public.certification_applications;
DROP POLICY IF EXISTS "Admins can manage all applications" ON public.certification_applications;

CREATE POLICY "Business owners can view their applications" 
  ON public.certification_applications 
  FOR SELECT 
  TO authenticated
  USING (applicant_id = auth.uid());

CREATE POLICY "Business owners can create applications" 
  ON public.certification_applications 
  FOR INSERT 
  TO authenticated
  WITH CHECK (applicant_id = auth.uid());

CREATE POLICY "Business owners can update their applications" 
  ON public.certification_applications 
  FOR UPDATE 
  TO authenticated
  USING (applicant_id = auth.uid());

CREATE POLICY "Admins can manage all applications" 
  ON public.certification_applications 
  FOR ALL 
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 3. Fix comments RLS policies
DROP POLICY IF EXISTS "Anyone can view comments" ON public.comments;
DROP POLICY IF EXISTS "Authenticated users can create comments" ON public.comments;
DROP POLICY IF EXISTS "Users can update their own comments" ON public.comments;
DROP POLICY IF EXISTS "Users can delete their own comments" ON public.comments;
DROP POLICY IF EXISTS "Users can view comments" ON public.comments;
DROP POLICY IF EXISTS "Users can create comments" ON public.comments;

CREATE POLICY "Users can view comments" 
  ON public.comments 
  FOR SELECT 
  TO authenticated
  USING (true);

CREATE POLICY "Users can create comments" 
  ON public.comments 
  FOR INSERT 
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own comments" 
  ON public.comments 
  FOR UPDATE 
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own comments" 
  ON public.comments 
  FOR DELETE 
  TO authenticated
  USING (user_id = auth.uid());

-- 4. Fix business locations policies
ALTER TABLE public.business_locations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view approved businesses" ON public.business_locations;
DROP POLICY IF EXISTS "Users can manage their own businesses" ON public.business_locations;
DROP POLICY IF EXISTS "Admins can manage all businesses" ON public.business_locations;
DROP POLICY IF EXISTS "Business owners can view their own businesses" ON public.business_locations;
DROP POLICY IF EXISTS "Business owners can create businesses" ON public.business_locations;
DROP POLICY IF EXISTS "Business owners can update their businesses" ON public.business_locations;

CREATE POLICY "Anyone can view approved businesses" 
  ON public.business_locations 
  FOR SELECT 
  USING (status = 'approved');

CREATE POLICY "Business owners can view their own businesses" 
  ON public.business_locations 
  FOR SELECT 
  TO authenticated
  USING (owner_id = auth.uid());

CREATE POLICY "Business owners can create businesses" 
  ON public.business_locations 
  FOR INSERT 
  TO authenticated
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Business owners can update their businesses" 
  ON public.business_locations 
  FOR UPDATE 
  TO authenticated
  USING (owner_id = auth.uid());

CREATE POLICY "Admins can manage all businesses" 
  ON public.business_locations 
  FOR ALL 
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 5. Fix community posts policies
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view community posts" ON public.community_posts;
DROP POLICY IF EXISTS "Pro users can create posts" ON public.community_posts;
DROP POLICY IF EXISTS "Users can update their own posts" ON public.community_posts;
DROP POLICY IF EXISTS "Users can delete their own posts" ON public.community_posts;
DROP POLICY IF EXISTS "Users can view community posts" ON public.community_posts;
DROP POLICY IF EXISTS "Authenticated users can create posts" ON public.community_posts;

CREATE POLICY "Users can view community posts" 
  ON public.community_posts 
  FOR SELECT 
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create posts" 
  ON public.community_posts 
  FOR INSERT 
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own posts" 
  ON public.community_posts 
  FOR UPDATE 
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own posts" 
  ON public.community_posts 
  FOR DELETE 
  TO authenticated
  USING (user_id = auth.uid());

-- 6. Fix community polls policies
ALTER TABLE public.community_polls ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can view active polls" ON public.community_polls;
DROP POLICY IF EXISTS "Users can manage their own polls" ON public.community_polls;
DROP POLICY IF EXISTS "Admins can manage all polls" ON public.community_polls;
DROP POLICY IF EXISTS "Premium users can create polls" ON public.community_polls;
DROP POLICY IF EXISTS "Users can view public polls" ON public.community_polls;
DROP POLICY IF EXISTS "Users can create polls" ON public.community_polls;
DROP POLICY IF EXISTS "Users can update their own polls" ON public.community_polls;
DROP POLICY IF EXISTS "Organization members can view organization polls" ON public.community_polls;

CREATE POLICY "Users can view public polls" 
  ON public.community_polls 
  FOR SELECT 
  TO authenticated
  USING (is_organization_poll = false OR business_id IS NULL);

CREATE POLICY "Users can create polls" 
  ON public.community_polls 
  FOR INSERT 
  TO authenticated
  WITH CHECK (creator_id = auth.uid());

CREATE POLICY "Users can update their own polls" 
  ON public.community_polls 
  FOR UPDATE 
  TO authenticated
  USING (creator_id = auth.uid());

CREATE POLICY "Organization members can view organization polls"
  ON public.community_polls 
  FOR SELECT
  TO authenticated
  USING (
    is_organization_poll = true AND
    EXISTS (
      SELECT 1 FROM public.business_members bm
      WHERE bm.user_id = auth.uid()
      AND bm.business_id = community_polls.business_id
      AND bm.status = 'accepted'
    )
  );

-- 7. Add indexes to improve performance
CREATE INDEX IF NOT EXISTS idx_post_interactions_user_id ON public.post_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_post_interactions_post_id ON public.post_interactions(post_id);
CREATE INDEX IF NOT EXISTS idx_certification_applications_applicant_id ON public.certification_applications(applicant_id);
CREATE INDEX IF NOT EXISTS idx_certification_applications_business_id ON public.certification_applications(business_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON public.comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_content_type_id ON public.comments(content_type, content_id);
CREATE INDEX IF NOT EXISTS idx_business_locations_owner_id ON public.business_locations(owner_id);
CREATE INDEX IF NOT EXISTS idx_business_locations_status ON public.business_locations(status);
CREATE INDEX IF NOT EXISTS idx_community_posts_user_id ON public.community_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_community_polls_creator_id ON public.community_polls(creator_id);
CREATE INDEX IF NOT EXISTS idx_community_polls_business_id ON public.community_polls(business_id);
CREATE INDEX IF NOT EXISTS idx_business_members_user_business ON public.business_members(user_id, business_id);
CREATE INDEX IF NOT EXISTS idx_business_members_status ON public.business_members(status);
