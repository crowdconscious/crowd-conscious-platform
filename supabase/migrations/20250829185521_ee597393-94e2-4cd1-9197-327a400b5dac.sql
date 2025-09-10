-- Enable PostGIS extension for geographic data types
CREATE EXTENSION IF NOT EXISTS postgis;

-- STEP 1: Update existing profiles table with new columns
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS user_type TEXT DEFAULT 'individual' CHECK (user_type IN ('individual', 'brand', 'admin'));
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS brand_name TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS brand_location GEOGRAPHY(POINT, 4326);
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS brand_address TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_conscious_verified BOOLEAN DEFAULT false;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS brand_description TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS brand_website TEXT;

-- STEP 2: Create all new tables for the community platform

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
    questions JSONB NOT NULL,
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
    commission DECIMAL(12,2),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'completed', 'rejected')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 9. Brand certifications table (using new name to avoid conflicts)
CREATE TABLE public.community_brand_certifications (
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

-- 11. Community polls table (renamed to avoid conflicts)
CREATE TABLE public.community_action_polls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action_id UUID REFERENCES public.actions(id) ON DELETE CASCADE NOT NULL,
    options JSONB NOT NULL,
    total_votes INTEGER DEFAULT 0,
    closes_at TIMESTAMPTZ
);

-- 12. Community poll votes table
CREATE TABLE public.community_poll_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    poll_id UUID REFERENCES public.community_action_polls(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES public.profiles(id) NOT NULL,
    option_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(poll_id, user_id)
);

-- Enable RLS on all new tables
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_stakeholders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_questionnaires ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_needs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.action_validations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_sponsorships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_brand_certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_action_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_poll_votes ENABLE ROW LEVEL SECURITY;