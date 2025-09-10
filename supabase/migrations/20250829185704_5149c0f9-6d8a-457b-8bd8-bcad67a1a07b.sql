-- Add comprehensive RLS policies for all new tables

-- Communities policies
CREATE POLICY "Communities are viewable by everyone" ON public.communities
  FOR SELECT USING (true);

CREATE POLICY "Users can create communities" ON public.communities
  FOR INSERT WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Community creators can update their communities" ON public.communities
  FOR UPDATE USING (auth.uid() = creator_id);

CREATE POLICY "Community creators can delete their communities" ON public.communities
  FOR DELETE USING (auth.uid() = creator_id);

-- Community stakeholders policies  
CREATE POLICY "Users can view community members" ON public.community_stakeholders
  FOR SELECT USING (true);

CREATE POLICY "Users can join communities" ON public.community_stakeholders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Community admins can manage members" ON public.community_stakeholders
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.community_stakeholders cs
      WHERE cs.community_id = community_stakeholders.community_id
      AND cs.user_id = auth.uid()
      AND cs.role IN ('founder', 'admin')
    )
  );

CREATE POLICY "Community admins can remove members" ON public.community_stakeholders
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.community_stakeholders cs
      WHERE cs.community_id = community_stakeholders.community_id
      AND cs.user_id = auth.uid()
      AND cs.role IN ('founder', 'admin')
    ) OR auth.uid() = user_id
  );

-- Community applications policies
CREATE POLICY "Users can view their own applications" ON public.community_applications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create applications" ON public.community_applications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Community admins can view applications" ON public.community_applications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.community_stakeholders cs
      WHERE cs.community_id = community_applications.community_id
      AND cs.user_id = auth.uid()
      AND cs.role IN ('founder', 'admin')
    )
  );

CREATE POLICY "Community admins can manage applications" ON public.community_applications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.community_stakeholders cs
      WHERE cs.community_id = community_applications.community_id
      AND cs.user_id = auth.uid()
      AND cs.role IN ('founder', 'admin')
    )
  );

-- Community questionnaires policies
CREATE POLICY "Anyone can view questionnaires" ON public.community_questionnaires
  FOR SELECT USING (true);

CREATE POLICY "Community admins can manage questionnaires" ON public.community_questionnaires
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.community_stakeholders cs
      WHERE cs.community_id = community_questionnaires.community_id
      AND cs.user_id = auth.uid()
      AND cs.role IN ('founder', 'admin')
    )
  );

-- Community needs policies
CREATE POLICY "Anyone can view community needs" ON public.community_needs
  FOR SELECT USING (true);

CREATE POLICY "Community members can create needs" ON public.community_needs
  FOR INSERT WITH CHECK (
    auth.uid() = created_by AND
    EXISTS (
      SELECT 1 FROM public.community_stakeholders cs
      WHERE cs.community_id = community_needs.community_id
      AND cs.user_id = auth.uid()
    )
  );

CREATE POLICY "Need creators can update their needs" ON public.community_needs
  FOR UPDATE USING (auth.uid() = created_by);

-- Actions policies
CREATE POLICY "Anyone can view actions" ON public.actions
  FOR SELECT USING (true);

CREATE POLICY "Community members can create actions" ON public.actions
  FOR INSERT WITH CHECK (
    auth.uid() = created_by AND
    EXISTS (
      SELECT 1 FROM public.community_stakeholders cs
      WHERE cs.community_id = actions.community_id
      AND cs.user_id = auth.uid()
    )
  );

CREATE POLICY "Action creators can update their actions" ON public.actions
  FOR UPDATE USING (auth.uid() = created_by);

-- Action validations policies
CREATE POLICY "Anyone can view validations" ON public.action_validations
  FOR SELECT USING (true);

CREATE POLICY "Validators can create validations" ON public.action_validations
  FOR INSERT WITH CHECK (
    auth.uid() = validator_id AND
    EXISTS (
      SELECT 1 FROM public.community_stakeholders cs
      JOIN public.actions a ON cs.community_id = a.community_id
      WHERE a.id = action_validations.action_id
      AND cs.user_id = auth.uid()
      AND cs.role IN ('validator', 'admin', 'founder')
    )
  );

-- Brand sponsorships policies
CREATE POLICY "Users can view their brand sponsorships" ON public.brand_sponsorships
  FOR SELECT USING (auth.uid() = brand_id);

CREATE POLICY "Brands can create sponsorships" ON public.brand_sponsorships
  FOR INSERT WITH CHECK (auth.uid() = brand_id);

CREATE POLICY "Brands can update their sponsorships" ON public.brand_sponsorships
  FOR UPDATE USING (auth.uid() = brand_id);

-- Brand certifications policies
CREATE POLICY "Anyone can view brand certifications" ON public.community_brand_certifications
  FOR SELECT USING (true);

CREATE POLICY "System can create certifications" ON public.community_brand_certifications
  FOR INSERT WITH CHECK (true);

-- Platform admins policies
CREATE POLICY "Only admins can view admin table" ON public.platform_admins
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.platform_admins
      WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Only existing admins can add new admins" ON public.platform_admins
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.platform_admins
      WHERE user_id = auth.uid()
    )
  );

-- Community polls policies
CREATE POLICY "Anyone can view polls" ON public.community_action_polls
  FOR SELECT USING (true);

CREATE POLICY "Action creators can create polls" ON public.community_action_polls
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.actions a
      WHERE a.id = community_action_polls.action_id
      AND a.created_by = auth.uid()
    )
  );

-- Community poll votes policies
CREATE POLICY "Users can view their votes" ON public.community_poll_votes
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can vote in polls" ON public.community_poll_votes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create database functions

-- Calculate community impact score
CREATE OR REPLACE FUNCTION public.calculate_community_impact(p_community_id uuid)
RETURNS integer AS $$
DECLARE
  impact_score integer := 0;
BEGIN
  SELECT 
    (COUNT(DISTINCT cs.user_id) * 10) + 
    (COUNT(DISTINCT a.id) * 20) + 
    (COALESCE(SUM(cn.current_funding), 0) / 100)::integer
  INTO impact_score
  FROM public.communities c
  LEFT JOIN public.community_stakeholders cs ON c.id = cs.community_id
  LEFT JOIN public.actions a ON c.id = a.community_id AND a.status = 'completed'
  LEFT JOIN public.community_needs cn ON c.id = cn.community_id
  WHERE c.id = p_community_id;
  
  RETURN COALESCE(impact_score, 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update brand verification status
CREATE OR REPLACE FUNCTION public.update_brand_verification_status()
RETURNS trigger AS $$
BEGIN
  UPDATE public.profiles 
  SET is_conscious_verified = true 
  WHERE id = NEW.brand_id 
  AND user_type = 'brand'
  AND NOT is_conscious_verified;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for brand verification
DROP TRIGGER IF EXISTS brand_verification_trigger ON public.community_brand_certifications;
CREATE TRIGGER brand_verification_trigger
AFTER INSERT ON public.community_brand_certifications
FOR EACH ROW
EXECUTE FUNCTION public.update_brand_verification_status();

-- Get conscious brands for map display
CREATE OR REPLACE FUNCTION public.get_conscious_brands_for_map()
RETURNS TABLE (
  id uuid,
  brand_name text,
  brand_location geography(Point, 4326),
  brand_address text,
  certification_count bigint,
  communities text[]
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    u.brand_name,
    u.brand_location,
    u.brand_address,
    COUNT(DISTINCT bc.id) as certification_count,
    ARRAY_AGG(DISTINCT c.name) as communities
  FROM public.profiles u
  INNER JOIN public.community_brand_certifications bc ON u.id = bc.brand_id
  INNER JOIN public.communities c ON bc.community_id = c.id
  WHERE u.user_type = 'brand' 
  AND u.is_conscious_verified = true
  AND u.brand_location IS NOT NULL
  GROUP BY u.id, u.brand_name, u.brand_location, u.brand_address;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Calculate platform commission
CREATE OR REPLACE FUNCTION public.calculate_platform_commission(amount decimal)
RETURNS decimal AS $$
BEGIN
  RETURN amount * 0.15;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;