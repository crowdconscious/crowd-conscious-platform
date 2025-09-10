-- Create users table with admin fields
CREATE TABLE IF NOT EXISTS public.users (
    id UUID REFERENCES auth.users(id) PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    user_role TEXT DEFAULT 'user' CHECK (user_role IN ('user', 'business_admin', 'platform_admin')),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'banned', 'pending')),
    tier TEXT DEFAULT 'free' CHECK (tier IN ('free', 'premium', 'enterprise')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    communities_count INTEGER DEFAULT 0,
    certifications_count INTEGER DEFAULT 0,
    total_actions INTEGER DEFAULT 0
);

-- Create businesses table
CREATE TABLE IF NOT EXISTS public.businesses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    website_url TEXT,
    contact_email TEXT,
    owner_id UUID REFERENCES public.users(id),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
    tier TEXT DEFAULT 'basic' CHECK (tier IN ('basic', 'premium', 'enterprise')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    certifications_count INTEGER DEFAULT 0,
    total_revenue DECIMAL(12,2) DEFAULT 0.00
);

-- Create communities table
CREATE TABLE IF NOT EXISTS public.communities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    creator_id UUID REFERENCES public.users(id),
    member_count INTEGER DEFAULT 0,
    is_private BOOLEAN DEFAULT false,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'archived')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create flagged_content table for content moderation
CREATE TABLE IF NOT EXISTS public.flagged_content (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    content_type TEXT NOT NULL CHECK (content_type IN ('post', 'comment', 'poll', 'event', 'business', 'user_profile')),
    content_id UUID NOT NULL,
    flagged_by_user_id UUID REFERENCES public.users(id),
    reason TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'approved', 'removed')),
    reviewed_by_admin_id UUID REFERENCES public.users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create admin_actions_log table for audit trail
CREATE TABLE IF NOT EXISTS public.admin_actions_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    admin_user_id UUID REFERENCES public.users(id) NOT NULL,
    action_type TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id UUID NOT NULL,
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create analytics_events table for tracking
CREATE TABLE IF NOT EXISTS public.analytics_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_type TEXT NOT NULL,
    user_id UUID REFERENCES public.users(id),
    session_id TEXT,
    event_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create revenue_records table for financial tracking
CREATE TABLE IF NOT EXISTS public.revenue_records (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    business_id UUID REFERENCES public.businesses(id),
    amount DECIMAL(12,2) NOT NULL,
    currency TEXT DEFAULT 'USD',
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('subscription', 'certification_fee', 'promotion_fee')),
    description TEXT,
    processed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_status ON public.users(status);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(user_role);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON public.users(created_at);
CREATE INDEX IF NOT EXISTS idx_businesses_status ON public.businesses(status);
CREATE INDEX IF NOT EXISTS idx_businesses_owner_id ON public.businesses(owner_id);
CREATE INDEX IF NOT EXISTS idx_flagged_content_status ON public.flagged_content(status);
CREATE INDEX IF NOT EXISTS idx_flagged_content_created_at ON public.flagged_content(created_at);
CREATE INDEX IF NOT EXISTS idx_admin_actions_admin_user_id ON public.admin_actions_log(admin_user_id);
CREATE INDEX IF NOT EXISTS idx_admin_actions_created_at ON public.admin_actions_log(created_at);
CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id ON public.analytics_events(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON public.analytics_events(created_at);
CREATE INDEX IF NOT EXISTS idx_revenue_records_business_id ON public.revenue_records(business_id);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flagged_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_actions_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenue_records ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for users table
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Platform admins can view all users" ON public.users
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Platform admins can update user status" ON public.users
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

-- Create RLS policies for businesses table
CREATE POLICY "Business owners can view their businesses" ON public.businesses
    FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Platform admins can view all businesses" ON public.businesses
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

-- Create RLS policies for admin-only tables
CREATE POLICY "Only platform admins can access flagged content" ON public.flagged_content
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

CREATE POLICY "Only platform admins can access admin actions log" ON public.admin_actions_log
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

CREATE POLICY "Only platform admins can access analytics events" ON public.analytics_events
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

CREATE POLICY "Only platform admins can access revenue records" ON public.revenue_records
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

-- Create functions for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updating timestamps
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_businesses_updated_at BEFORE UPDATE ON public.businesses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_communities_updated_at BEFORE UPDATE ON public.communities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some demo data for testing
INSERT INTO public.users (id, email, full_name, user_role, status, tier) VALUES
    ('550e8400-e29b-41d4-a716-446655440000', 'admin@crowdconscious.com', 'Platform Admin', 'platform_admin', 'active', 'enterprise'),
    ('550e8400-e29b-41d4-a716-446655440001', 'user1@example.com', 'John Doe', 'user', 'active', 'free'),
    ('550e8400-e29b-41d4-a716-446655440002', 'business@example.com', 'Jane Smith', 'business_admin', 'active', 'premium')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.businesses (id, name, description, owner_id, status, tier) VALUES
    ('660e8400-e29b-41d4-a716-446655440000', 'Eco-Friendly Store', 'Sustainable products for conscious consumers', '550e8400-e29b-41d4-a716-446655440002', 'approved', 'premium'),
    ('660e8400-e29b-41d4-a716-446655440001', 'Green Tech Solutions', 'Technology for environmental sustainability', '550e8400-e29b-41d4-a716-446655440002', 'pending', 'basic')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.communities (id, name, description, creator_id, member_count) VALUES
    ('770e8400-e29b-41d4-a716-446655440000', 'Sustainable Living', 'Community for eco-conscious lifestyle tips', '550e8400-e29b-41d4-a716-446655440001', 150),
    ('770e8400-e29b-41d4-a716-446655440001', 'Local Business Support', 'Supporting local businesses in our area', '550e8400-e29b-41d4-a716-446655440001', 89)
ON CONFLICT (id) DO NOTHING;
