-- Crowd Conscious Core Database Schema
-- This migration creates the complete database structure for the platform

-- Enable PostGIS for geographic features (for maps)
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create custom types/enums
CREATE TYPE user_type AS ENUM ('individual', 'brand', 'admin');
CREATE TYPE core_value AS ENUM ('clean_air', 'clean_water', 'safe_cities', 'zero_waste', 'fair_trade');
CREATE TYPE membership_type AS ENUM ('open', 'application', 'invite_only');
CREATE TYPE action_type AS ENUM ('event', 'challenge', 'poll', 'initiative');
CREATE TYPE sponsorship_status AS ENUM ('pending', 'approved', 'completed', 'rejected');
CREATE TYPE certification_status AS ENUM ('pending', 'approved', 'expired', 'revoked');

-- =============================================
-- USERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  email TEXT NOT NULL UNIQUE,
  user_type user_type NOT NULL DEFAULT 'individual',
  first_name TEXT,
  last_name TEXT,
  company_name TEXT,
  phone TEXT,
  bio TEXT,
  avatar_url TEXT,
  website_url TEXT,
  location_address TEXT,
  location_coordinates GEOGRAPHY(POINT, 4326),
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for performance
CREATE INDEX idx_users_auth_user_id ON public.users(auth_user_id);
CREATE INDEX idx_users_user_type ON public.users(user_type);
CREATE INDEX idx_users_location ON public.users USING GIST(location_coordinates);

-- =============================================
-- COMMUNITIES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.communities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  creator_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  core_values core_value[] NOT NULL CHECK (array_length(core_values, 1) >= 3),
  membership_type membership_type DEFAULT 'open',
  location_address TEXT,
  location_coordinates GEOGRAPHY(POINT, 4326),
  member_count INTEGER DEFAULT 0,
  max_members INTEGER,
  cover_image_url TEXT,
  website_url TEXT,
  social_links JSONB DEFAULT '{}',
  rules TEXT,
  is_active BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_communities_creator ON public.communities(creator_id);
CREATE INDEX idx_communities_core_values ON public.communities USING GIN(core_values);
CREATE INDEX idx_communities_location ON public.communities USING GIST(location_coordinates);
CREATE INDEX idx_communities_active ON public.communities(is_active) WHERE is_active = true;

-- =============================================
-- COMMUNITY STAKEHOLDERS (MEMBERSHIP)
-- =============================================
CREATE TABLE IF NOT EXISTS public.community_stakeholders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member', -- member, moderator, admin
  voting_power INTEGER DEFAULT 1,
  join_date TIMESTAMPTZ DEFAULT NOW(),
  application_message TEXT,
  application_status TEXT DEFAULT 'approved', -- pending, approved, rejected
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(community_id, user_id)
);

-- Indexes
CREATE INDEX idx_stakeholders_community ON public.community_stakeholders(community_id);
CREATE INDEX idx_stakeholders_user ON public.community_stakeholders(user_id);
CREATE INDEX idx_stakeholders_active ON public.community_stakeholders(is_active) WHERE is_active = true;

-- =============================================
-- COMMUNITY NEEDS (FOR BRAND SPONSORSHIP)
-- =============================================
CREATE TABLE IF NOT EXISTS public.community_needs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE,
  created_by_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT, -- infrastructure, events, equipment, etc.
  required_amount DECIMAL(10,2),
  currency TEXT DEFAULT 'USD',
  priority_level INTEGER DEFAULT 1, -- 1=low, 5=high
  core_values_alignment core_value[] NOT NULL,
  deadline_date TIMESTAMPTZ,
  location_address TEXT,
  location_coordinates GEOGRAPHY(POINT, 4326),
  images JSONB DEFAULT '[]',
  documents JSONB DEFAULT '[]',
  total_raised DECIMAL(10,2) DEFAULT 0,
  is_fulfilled BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_needs_community ON public.community_needs(community_id);
CREATE INDEX idx_needs_creator ON public.community_needs(created_by_user_id);
CREATE INDEX idx_needs_values ON public.community_needs USING GIN(core_values_alignment);
CREATE INDEX idx_needs_active ON public.community_needs(is_active) WHERE is_active = true;

-- =============================================
-- ACTIONS (EVENTS, CHALLENGES, POLLS, INITIATIVES)
-- =============================================
CREATE TABLE IF NOT EXISTS public.actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE,
  created_by_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  action_type action_type NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content JSONB DEFAULT '{}', -- flexible content based on action type
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  location_address TEXT,
  location_coordinates GEOGRAPHY(POINT, 4326),
  max_participants INTEGER,
  current_participants INTEGER DEFAULT 0,
  required_core_values core_value[],
  images JSONB DEFAULT '[]',
  external_links JSONB DEFAULT '[]',
  voting_options JSONB DEFAULT '[]', -- for polls
  is_featured BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_actions_community ON public.actions(community_id);
CREATE INDEX idx_actions_creator ON public.actions(created_by_user_id);
CREATE INDEX idx_actions_type ON public.actions(action_type);
CREATE INDEX idx_actions_dates ON public.actions(start_date, end_date);
CREATE INDEX idx_actions_location ON public.actions USING GIST(location_coordinates);

-- =============================================
-- ACTION PARTICIPANTS
-- =============================================
CREATE TABLE IF NOT EXISTS public.action_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_id UUID REFERENCES public.actions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  participation_type TEXT DEFAULT 'participant', -- participant, volunteer, organizer
  response_data JSONB DEFAULT '{}', -- for poll responses, challenge submissions, etc.
  check_in_time TIMESTAMPTZ,
  notes TEXT,
  is_confirmed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(action_id, user_id)
);

-- Indexes
CREATE INDEX idx_participants_action ON public.action_participants(action_id);
CREATE INDEX idx_participants_user ON public.action_participants(user_id);

-- =============================================
-- BRAND SPONSORSHIPS
-- =============================================
CREATE TABLE IF NOT EXISTS public.brand_sponsorships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  community_need_id UUID REFERENCES public.community_needs(id) ON DELETE CASCADE,
  sponsored_amount DECIMAL(10,2) NOT NULL,
  platform_commission DECIMAL(10,2) NOT NULL, -- 15% of sponsored_amount
  net_amount DECIMAL(10,2) NOT NULL, -- sponsored_amount - platform_commission
  currency TEXT DEFAULT 'USD',
  sponsorship_status sponsorship_status DEFAULT 'pending',
  message_from_brand TEXT,
  brand_logo_url TEXT,
  brand_website_url TEXT,
  payment_method TEXT,
  payment_reference TEXT,
  community_validation_votes INTEGER DEFAULT 0,
  community_validation_required INTEGER DEFAULT 3,
  validation_deadline TIMESTAMPTZ,
  sponsorship_date TIMESTAMPTZ DEFAULT NOW(),
  completion_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_sponsorships_brand ON public.brand_sponsorships(brand_user_id);
CREATE INDEX idx_sponsorships_need ON public.brand_sponsorships(community_need_id);
CREATE INDEX idx_sponsorships_status ON public.brand_sponsorships(sponsorship_status);

-- =============================================
-- BRAND CERTIFICATIONS
-- =============================================
CREATE TABLE IF NOT EXISTS public.brand_certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  certification_name TEXT NOT NULL,
  core_values_certified core_value[] NOT NULL,
  total_sponsorship_amount DECIMAL(10,2) DEFAULT 0,
  total_communities_supported INTEGER DEFAULT 0,
  certification_status certification_status DEFAULT 'pending',
  certification_score DECIMAL(3,2), -- 0.00 to 5.00
  certification_date TIMESTAMPTZ,
  expiry_date TIMESTAMPTZ,
  last_review_date TIMESTAMPTZ,
  certification_document_url TEXT,
  badge_url TEXT,
  is_featured_on_map BOOLEAN DEFAULT false,
  map_display_priority INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_certifications_brand ON public.brand_certifications(brand_user_id);
CREATE INDEX idx_certifications_values ON public.brand_certifications USING GIN(core_values_certified);
CREATE INDEX idx_certifications_status ON public.brand_certifications(certification_status);
CREATE INDEX idx_certifications_map ON public.brand_certifications(is_featured_on_map) WHERE is_featured_on_map = true;

-- =============================================
-- SPONSORSHIP VALIDATIONS (COMMUNITY VOTING)
-- =============================================
CREATE TABLE IF NOT EXISTS public.sponsorship_validations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sponsorship_id UUID REFERENCES public.brand_sponsorships(id) ON DELETE CASCADE,
  validator_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE,
  validation_vote BOOLEAN NOT NULL, -- true = approve, false = reject
  validation_comment TEXT,
  validator_stake INTEGER DEFAULT 1, -- voting power
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(sponsorship_id, validator_user_id)
);

-- Indexes
CREATE INDEX idx_validations_sponsorship ON public.sponsorship_validations(sponsorship_id);
CREATE INDEX idx_validations_validator ON public.sponsorship_validations(validator_user_id);
CREATE INDEX idx_validations_community ON public.sponsorship_validations(community_id);

-- =============================================
-- PLATFORM ANALYTICS & REVENUE TRACKING
-- =============================================
CREATE TABLE IF NOT EXISTS public.platform_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_type TEXT NOT NULL, -- 'commission_earned', 'user_signup', 'sponsorship_completed', etc.
  metric_value DECIMAL(15,2),
  metric_data JSONB DEFAULT '{}',
  related_entity_type TEXT, -- 'user', 'community', 'sponsorship', etc.
  related_entity_id UUID,
  recorded_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_analytics_type ON public.platform_analytics(metric_type);
CREATE INDEX idx_analytics_date ON public.platform_analytics(recorded_date);
CREATE INDEX idx_analytics_entity ON public.platform_analytics(related_entity_type, related_entity_id);

-- =============================================
-- TRIGGERS FOR UPDATED_AT TIMESTAMPS
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to all tables with updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_communities_updated_at BEFORE UPDATE ON public.communities FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_needs_updated_at BEFORE UPDATE ON public.community_needs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_actions_updated_at BEFORE UPDATE ON public.actions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sponsorships_updated_at BEFORE UPDATE ON public.brand_sponsorships FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_certifications_updated_at BEFORE UPDATE ON public.brand_certifications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- TRIGGERS FOR AUTOMATIC CALCULATIONS
-- =============================================

-- Update community member count when stakeholders change
CREATE OR REPLACE FUNCTION update_community_member_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.is_active = true THEN
        UPDATE public.communities 
        SET member_count = member_count + 1 
        WHERE id = NEW.community_id;
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.is_active = true AND NEW.is_active = false THEN
            UPDATE public.communities 
            SET member_count = member_count - 1 
            WHERE id = NEW.community_id;
        ELSIF OLD.is_active = false AND NEW.is_active = true THEN
            UPDATE public.communities 
            SET member_count = member_count + 1 
            WHERE id = NEW.community_id;
        END IF;
    ELSIF TG_OP = 'DELETE' AND OLD.is_active = true THEN
        UPDATE public.communities 
        SET member_count = member_count - 1 
        WHERE id = OLD.community_id;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

CREATE TRIGGER update_community_member_count_trigger
    AFTER INSERT OR UPDATE OR DELETE ON public.community_stakeholders
    FOR EACH ROW EXECUTE FUNCTION update_community_member_count();

-- Update action participant count
CREATE OR REPLACE FUNCTION update_action_participant_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.actions 
        SET current_participants = current_participants + 1 
        WHERE id = NEW.action_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.actions 
        SET current_participants = current_participants - 1 
        WHERE id = OLD.action_id;
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

CREATE TRIGGER update_action_participant_count_trigger
    AFTER INSERT OR DELETE ON public.action_participants
    FOR EACH ROW EXECUTE FUNCTION update_action_participant_count();

-- Calculate platform commission automatically
CREATE OR REPLACE FUNCTION calculate_platform_commission()
RETURNS TRIGGER AS $$
BEGIN
    NEW.platform_commission = NEW.sponsored_amount * 0.15; -- 15% commission
    NEW.net_amount = NEW.sponsored_amount - NEW.platform_commission;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER calculate_commission_trigger
    BEFORE INSERT OR UPDATE ON public.brand_sponsorships
    FOR EACH ROW EXECUTE FUNCTION calculate_platform_commission();

-- =============================================
-- HELPER FUNCTIONS
-- =============================================

-- Function to get user's communities
CREATE OR REPLACE FUNCTION get_user_communities(user_uuid UUID)
RETURNS TABLE (
    community_id UUID,
    community_name TEXT,
    role TEXT,
    join_date TIMESTAMPTZ
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.id,
        c.name,
        cs.role,
        cs.join_date
    FROM public.communities c
    JOIN public.community_stakeholders cs ON c.id = cs.community_id
    WHERE cs.user_id = user_uuid AND cs.is_active = true;
END;
$$ language 'plpgsql';

-- Function to calculate brand certification score
CREATE OR REPLACE FUNCTION calculate_brand_score(brand_uuid UUID)
RETURNS DECIMAL(3,2) AS $$
DECLARE
    total_sponsored DECIMAL(10,2);
    communities_count INTEGER;
    avg_validation_score DECIMAL(3,2);
    final_score DECIMAL(3,2);
BEGIN
    -- Get total sponsorship amount
    SELECT COALESCE(SUM(sponsored_amount), 0) INTO total_sponsored
    FROM public.brand_sponsorships 
    WHERE brand_user_id = brand_uuid AND sponsorship_status = 'completed';
    
    -- Get number of communities supported
    SELECT COUNT(DISTINCT bs.community_need_id) INTO communities_count
    FROM public.brand_sponsorships bs
    JOIN public.community_needs cn ON bs.community_need_id = cn.id
    WHERE bs.brand_user_id = brand_uuid AND bs.sponsorship_status = 'completed';
    
    -- Calculate score based on sponsorship amount, community diversity, and validation feedback
    final_score = LEAST(5.0, 
        (total_sponsored / 10000.0) + -- $10k = 1 point
        (communities_count * 0.5) + -- Each community = 0.5 points
        2.0 -- Base score for participation
    );
    
    RETURN ROUND(final_score, 2);
END;
$$ language 'plpgsql';

-- =============================================
-- INITIAL DATA SEEDING
-- =============================================

-- Insert core value definitions (for reference)
INSERT INTO public.platform_analytics (metric_type, metric_data) VALUES 
('core_values_definitions', '{
  "clean_air": {"name": "Clean Air", "description": "Reducing air pollution and improving air quality", "color": "#87CEEB"},
  "clean_water": {"name": "Clean Water", "description": "Protecting water sources and ensuring clean water access", "color": "#4682B4"},
  "safe_cities": {"name": "Safe Cities", "description": "Creating safer urban environments for all", "color": "#32CD32"},
  "zero_waste": {"name": "Zero Waste", "description": "Minimizing waste and promoting circular economy", "color": "#228B22"},
  "fair_trade": {"name": "Fair Trade", "description": "Supporting ethical business practices and fair labor", "color": "#FF6347"}
}'::jsonb)
ON CONFLICT DO NOTHING;

COMMENT ON TABLE public.users IS 'Main users table supporting individuals, brands, and admins';
COMMENT ON TABLE public.communities IS 'Local communities organized around core values';
COMMENT ON TABLE public.community_stakeholders IS 'Community membership and governance';
COMMENT ON TABLE public.community_needs IS 'Community funding needs for brand sponsorship';
COMMENT ON TABLE public.actions IS 'Community actions: events, challenges, polls, initiatives';
COMMENT ON TABLE public.brand_sponsorships IS 'Brand sponsorships with 15% platform commission';
COMMENT ON TABLE public.brand_certifications IS 'Conscious brand certifications for map display';
COMMENT ON TABLE public.platform_analytics IS 'Platform metrics and revenue tracking';
