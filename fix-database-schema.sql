-- Fix and complete the database schema
-- This script will add missing columns and tables

-- First, add missing columns to users table
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS user_role TEXT DEFAULT 'user' CHECK (user_role IN ('user', 'business_admin', 'platform_admin')),
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'banned', 'pending')),
ADD COLUMN IF NOT EXISTS tier TEXT DEFAULT 'free' CHECK (tier IN ('free', 'premium', 'enterprise')),
ADD COLUMN IF NOT EXISTS full_name TEXT,
ADD COLUMN IF NOT EXISTS avatar_url TEXT,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS communities_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS certifications_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_actions INTEGER DEFAULT 0;

-- Create missing businesses table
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
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "Platform admins can view all users" ON public.users;
CREATE POLICY "Platform admins can view all users" ON public.users
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

DROP POLICY IF EXISTS "Platform admins can update user status" ON public.users;
CREATE POLICY "Platform admins can update user status" ON public.users
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

-- Create RLS policies for businesses table
DROP POLICY IF EXISTS "Business owners can view their businesses" ON public.businesses;
CREATE POLICY "Business owners can view their businesses" ON public.businesses
    FOR SELECT USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Platform admins can view all businesses" ON public.businesses;
CREATE POLICY "Platform admins can view all businesses" ON public.businesses
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

-- Create RLS policies for admin-only tables
DROP POLICY IF EXISTS "Only platform admins can access flagged content" ON public.flagged_content;
CREATE POLICY "Only platform admins can access flagged content" ON public.flagged_content
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

DROP POLICY IF EXISTS "Only platform admins can access admin actions log" ON public.admin_actions_log;
CREATE POLICY "Only platform admins can access admin actions log" ON public.admin_actions_log
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

DROP POLICY IF EXISTS "Only platform admins can access analytics events" ON public.analytics_events;
CREATE POLICY "Only platform admins can access analytics events" ON public.analytics_events
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() AND user_role = 'platform_admin'
        )
    );

DROP POLICY IF EXISTS "Only platform admins can access revenue records" ON public.revenue_records;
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
DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_businesses_updated_at ON public.businesses;
CREATE TRIGGER update_businesses_updated_at BEFORE UPDATE ON public.businesses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_communities_updated_at ON public.communities;
CREATE TRIGGER update_communities_updated_at BEFORE UPDATE ON public.communities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some demo data for testing (only if not exists)
INSERT INTO public.users (id, email, full_name, user_role, status, tier) VALUES
    ('550e8400-e29b-41d4-a716-446655440000', 'admin@crowdconscious.com', 'Platform Admin', 'platform_admin', 'active', 'enterprise'),
    ('550e8400-e29b-41d4-a716-446655440001', 'user1@example.com', 'John Doe', 'user', 'active', 'free'),
    ('550e8400-e29b-41d4-a716-446655440002', 'business@example.com', 'Jane Smith', 'business_admin', 'active', 'premium')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.businesses (id, name, description, owner_id, status, tier) VALUES
    ('660e8400-e29b-41d4-a716-446655440000', 'Eco-Friendly Store', 'Sustainable products for conscious consumers', '550e8400-e29b-41d4-a716-446655440002', 'approved', 'premium'),
    ('660e8400-e29b-41d4-a716-446655440001', 'Green Tech Solutions', 'Technology for environmental sustainability', '550e8400-e29b-41d4-a716-446655440002', 'pending', 'basic')
ON CONFLICT (id) DO NOTHING;

-- Success message
SELECT 'Database schema successfully updated! All tables and policies are now in place.' as result;
