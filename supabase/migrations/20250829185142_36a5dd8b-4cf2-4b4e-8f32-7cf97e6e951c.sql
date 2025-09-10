-- STEP 1: Update existing users table (assuming it exists as profiles)
-- Add new columns for the community platform transformation

-- First, let's add user_type to profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS user_type TEXT DEFAULT 'individual' CHECK (user_type IN ('individual', 'brand', 'admin'));

-- Add brand-specific fields
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS brand_name TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS brand_location GEOGRAPHY(POINT, 4326);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS brand_address TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_conscious_verified BOOLEAN DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS brand_description TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS brand_website TEXT;

-- STEP 2: Create all new tables

-- 1. Communities table
CREATE TABLE public.communities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    creator_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    core_values TEXT[] CHECK (array_length(core_values, 1) >= 3),
    member_count INTEGER DEFAULT 1,
    treasury_amount DECIMAL(12,2) DEFAULT 0,
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    invitation_rules JSONB DEFAULT '{"type": "open"}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Community stakeholders table
CREATE TABLE public.community_stakeholders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    role TEXT CHECK (role IN ('founder', 'admin', 'validator', 'member')) NOT NULL,
    voting_power INTEGER DEFAULT 1,
    joined_at TIMESTAMPTZ DEFAULT now(),
    contributions_count INTEGER DEFAULT 0,
    UNIQUE(community_id, user_id)
);

-- 3. Community applications table
CREATE TABLE public.community_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    questionnaire_responses JSONB,
    score INTEGER,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    submitted_at TIMESTAMPTZ DEFAULT now(),
    reviewed_at TIMESTAMPTZ,
    reviewed_by UUID REFERENCES public.profiles(id)
);

-- 4. Community questionnaires table
CREATE TABLE public.community_questionnaires (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE NOT NULL,
    questions JSONB NOT NULL, -- Array of {id, question, type, weight, options}
    passing_score INTEGER DEFAULT 70,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Community needs table
CREATE TABLE public.community_needs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    funding_goal DECIMAL(12,2) CHECK (funding_goal > 0),
    current_funding DECIMAL(12,2) DEFAULT 0,
    impact_metrics JSONB,
    status TEXT DEFAULT 'proposed' CHECK (status IN ('proposed', 'validated', 'funded', 'completed')),
    created_by UUID REFERENCES public.profiles(id) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Actions table
CREATE TABLE public.actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE NOT NULL,
    need_id UUID REFERENCES public.community_needs(id),
    type TEXT CHECK (type IN ('event', 'challenge', 'poll', 'initiative')) NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    location TEXT,
    impact_metrics JSONB,
    required_validations INTEGER DEFAULT 3,
    current_validations INTEGER DEFAULT 0,
    status TEXT DEFAULT 'proposed' CHECK (status IN ('proposed', 'validated', 'active', 'completed')),
    created_by UUID REFERENCES public.profiles(id) NOT NULL,
    start_date TIMESTAMPTZ,
    end_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. Action validations table
CREATE TABLE public.action_validations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action_id UUID REFERENCES public.actions(id) ON DELETE CASCADE NOT NULL,
    validator_id UUID REFERENCES public.profiles(id) NOT NULL,
    vote TEXT CHECK (vote IN ('approve', 'reject')) NOT NULL,
    comment TEXT,
    validated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(action_id, validator_id)
);

-- 8. Brand sponsorships table
CREATE TABLE public.brand_sponsorships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_id UUID REFERENCES public.profiles(id) NOT NULL,
    community_id UUID REFERENCES public.communities(id) NOT NULL,
    need_id UUID REFERENCES public.community_needs(id) NOT NULL,
    amount DECIMAL(12,2) CHECK (amount > 0) NOT NULL,
    commission DECIMAL(12,2), -- 15% platform fee
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'completed', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 9. Brand certifications table
CREATE TABLE public.new_brand_certifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    brand_id UUID REFERENCES public.profiles(id) NOT NULL,
    community_id UUID REFERENCES public.communities(id) NOT NULL,
    sponsorship_id UUID REFERENCES public.brand_sponsorships(id) NOT NULL,
    certification_level TEXT,
    issued_at TIMESTAMPTZ DEFAULT now(),
    expires_at TIMESTAMPTZ,
    impact_report JSONB
);

-- 10. Platform admins table
CREATE TABLE public.platform_admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) NOT NULL,
    permissions TEXT[] DEFAULT ARRAY['all'],
    added_at TIMESTAMPTZ DEFAULT now()
);

-- 11. Polls table
CREATE TABLE public.new_polls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action_id UUID REFERENCES public.actions(id) ON DELETE CASCADE NOT NULL,
    options JSONB NOT NULL, -- Array of {id, text, vote_count}
    total_votes INTEGER DEFAULT 0,
    closes_at TIMESTAMPTZ
);

-- 12. Poll votes table
CREATE TABLE public.new_poll_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    poll_id UUID REFERENCES public.new_polls(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) NOT NULL,
    option_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(poll_id, user_id)
);

-- STEP 4: Create database functions

-- Calculate community impact score
CREATE OR REPLACE FUNCTION public.calculate_community_impact(p_community_id uuid)
RETURNS integer AS $$
DECLARE
  impact_score integer := 0;
BEGIN
  -- Calculate based on completed actions, active members, funding raised
  SELECT 
    (COUNT(DISTINCT cs.user_id) * 10) + -- members
    (COUNT(DISTINCT a.id) * 20) + -- completed actions
    (COALESCE(SUM(cn.current_funding), 0) / 100)::integer -- funding raised
  INTO impact_score
  FROM public.communities c
  LEFT JOIN public.community_stakeholders cs ON c.id = cs.community_id
  LEFT JOIN public.actions a ON c.id = a.community_id AND a.status = 'completed'
  LEFT JOIN public.community_needs cn ON c.id = cn.community_id
  WHERE c.id = p_community_id;
  
  RETURN COALESCE(impact_score, 0);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update brand verification status when they get their first certification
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
DROP TRIGGER IF EXISTS brand_verification_trigger ON public.new_brand_certifications;
CREATE TRIGGER brand_verification_trigger
AFTER INSERT ON public.new_brand_certifications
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
  INNER JOIN public.new_brand_certifications bc ON u.id = bc.brand_id
  INNER JOIN public.communities c ON bc.community_id = c.id
  WHERE u.user_type = 'brand' 
  AND u.is_conscious_verified = true
  AND u.brand_location IS NOT NULL
  GROUP BY u.id, u.brand_name, u.brand_location, u.brand_address;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Calculate platform commission (15%)
CREATE OR REPLACE FUNCTION public.calculate_platform_commission(amount decimal)
RETURNS decimal AS $$
BEGIN
  RETURN amount * 0.15;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- STEP 5: Set up RLS policies
-- Enable RLS on all new tables
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_stakeholders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_questionnaires ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_needs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_validations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_sponsorships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.new_brand_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.new_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.new_poll_votes ENABLE ROW LEVEL SECURITY;

-- Communities policies
CREATE POLICY "Communities are viewable by everyone" ON public.communities
  FOR SELECT USING (true);

CREATE POLICY "Users can create communities" ON public.communities
  FOR INSERT WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Community creators can update their communities" ON public.communities
  FOR UPDATE USING (auth.uid() = creator_id);

-- Community stakeholders policies  
CREATE POLICY "Users can view community members" ON public.community_stakeholders
  FOR SELECT USING (true);

CREATE POLICY "Community admins can manage members" ON public.community_stakeholders
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.community_stakeholders cs
      WHERE cs.community_id = community_stakeholders.community_id
      AND cs.user_id = auth.uid()
      AND cs.role IN ('founder', 'admin')
    )
  );

-- Community applications policies
CREATE POLICY "Users can view their own applications" ON public.community_applications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create applications" ON public.community_applications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Community admins can manage applications" ON public.community_applications
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.community_stakeholders cs
      WHERE cs.community_id = community_applications.community_id
      AND cs.user_id = auth.uid()
      AND cs.role IN ('founder', 'admin')
    )
  );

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

-- Add basic policies for other tables
CREATE POLICY "Users can view their brand sponsorships" ON public.brand_sponsorships
  FOR SELECT USING (auth.uid() = brand_id);

CREATE POLICY "Users can view their certifications" ON public.new_brand_certifications
  FOR SELECT USING (auth.uid() = brand_id);

CREATE POLICY "Anyone can view polls" ON public.new_polls
  FOR SELECT USING (true);

CREATE POLICY "Users can vote in polls" ON public.new_poll_votes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their votes" ON public.new_poll_votes
  FOR SELECT USING (auth.uid() = user_id);