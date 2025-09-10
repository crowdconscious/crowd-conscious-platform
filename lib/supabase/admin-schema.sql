-- Admin Dashboard Database Schema
-- Run this in your Supabase SQL editor to set up the admin database tables

-- Users table (extend existing auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'business', 'admin')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending')),
  admin_permissions JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  communities_count INTEGER DEFAULT 0,
  certifications_count INTEGER DEFAULT 0
);

-- Businesses table
CREATE TABLE IF NOT EXISTS public.businesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  name TEXT NOT NULL,
  email TEXT,
  category TEXT,
  location TEXT,
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('verified', 'pending', 'rejected', 'under_review')),
  certifications_count INTEGER DEFAULT 0,
  revenue DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Communities table
CREATE TABLE IF NOT EXISTS public.communities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  creator_id UUID REFERENCES auth.users(id),
  members_count INTEGER DEFAULT 0,
  engagement_rate DECIMAL(5,2) DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Flagged Content table
CREATE TABLE IF NOT EXISTS public.flagged_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type TEXT NOT NULL CHECK (content_type IN ('post', 'comment', 'event', 'poll', 'image')),
  content_id UUID,
  title TEXT,
  content TEXT,
  author_id UUID REFERENCES auth.users(id),
  reported_by UUID[] DEFAULT '{}',
  report_count INTEGER DEFAULT 0,
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'removed', 'under_review')),
  severity TEXT DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  community_id UUID REFERENCES public.communities(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  reported_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin Actions Log table
CREATE TABLE IF NOT EXISTS public.admin_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES auth.users(id),
  action_type TEXT NOT NULL,
  target_type TEXT,
  target_id UUID,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Analytics Events table
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  properties JSONB DEFAULT '{}',
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Revenue Tracking table
CREATE TABLE IF NOT EXISTS public.revenue_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  business_id UUID REFERENCES public.businesses(id),
  user_id UUID REFERENCES auth.users(id),
  transaction_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB DEFAULT '{}'
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);
CREATE INDEX IF NOT EXISTS idx_profiles_created_at ON public.profiles(created_at);
CREATE INDEX IF NOT EXISTS idx_businesses_status ON public.businesses(status);
CREATE INDEX IF NOT EXISTS idx_businesses_category ON public.businesses(category);
CREATE INDEX IF NOT EXISTS idx_flagged_content_status ON public.flagged_content(status);
CREATE INDEX IF NOT EXISTS idx_flagged_content_severity ON public.flagged_content(severity);
CREATE INDEX IF NOT EXISTS idx_admin_actions_admin_id ON public.admin_actions(admin_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_event_type ON public.analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_events_timestamp ON public.analytics_events(timestamp);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flagged_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenue_records ENABLE ROW LEVEL SECURITY;

-- RLS Policies for admin access
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

CREATE POLICY "Admins can manage businesses" ON public.businesses
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

CREATE POLICY "Admins can manage flagged content" ON public.flagged_content
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
      AND role = 'admin'
    )
  );

-- Functions for admin dashboard statistics
CREATE OR REPLACE FUNCTION get_admin_stats()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_users', (SELECT COUNT(*) FROM public.profiles),
    'total_businesses', (SELECT COUNT(*) FROM public.businesses),
    'total_communities', (SELECT COUNT(*) FROM public.communities),
    'pending_approvals', (SELECT COUNT(*) FROM public.businesses WHERE status = 'pending'),
    'flagged_content', (SELECT COUNT(*) FROM public.flagged_content WHERE status = 'pending'),
    'total_revenue', (SELECT COALESCE(SUM(amount), 0) FROM public.revenue_records),
    'user_growth', (
      SELECT ROUND(
        CASE 
          WHEN COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '60 days') = 0 THEN 0
          ELSE (
            COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days')::DECIMAL / 
            NULLIF(COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '60 days' AND created_at < NOW() - INTERVAL '30 days'), 0) - 1
          ) * 100
        END, 2
      ) FROM public.profiles
    )
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to log admin actions
CREATE OR REPLACE FUNCTION log_admin_action(
  action_type TEXT,
  target_type TEXT DEFAULT NULL,
  target_id UUID DEFAULT NULL,
  details JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
  action_id UUID;
BEGIN
  INSERT INTO public.admin_actions (admin_id, action_type, target_type, target_id, details)
  VALUES (auth.uid(), action_type, target_type, target_id, details)
  RETURNING id INTO action_id;
  
  RETURN action_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Sample data for testing (run only if tables are empty)
INSERT INTO public.profiles (id, email, full_name, role, status, created_at, communities_count, certifications_count)
SELECT 
  gen_random_uuid(),
  'demo' || generate_series || '@example.com',
  'Demo User ' || generate_series,
  CASE 
    WHEN generate_series % 10 = 0 THEN 'admin'
    WHEN generate_series % 5 = 0 THEN 'business' 
    ELSE 'user' 
  END,
  CASE 
    WHEN generate_series % 20 = 0 THEN 'suspended'
    WHEN generate_series % 15 = 0 THEN 'pending'
    ELSE 'active'
  END,
  NOW() - (generate_series || ' days')::INTERVAL,
  FLOOR(RANDOM() * 5),
  FLOOR(RANDOM() * 3)
FROM generate_series(1, 50)
WHERE NOT EXISTS (SELECT 1 FROM public.profiles LIMIT 1);

-- Insert sample businesses
INSERT INTO public.businesses (user_id, name, email, category, location, description, status, certifications_count, revenue, created_at)
SELECT 
  (SELECT id FROM public.profiles WHERE role = 'business' ORDER BY RANDOM() LIMIT 1),
  'Business ' || generate_series,
  'business' || generate_series || '@example.com',
  (ARRAY['Food & Beverage', 'Technology', 'Retail', 'Energy', 'Fashion', 'Healthcare'])[1 + (generate_series % 6)],
  (ARRAY['San Francisco, CA', 'Austin, TX', 'Portland, OR', 'Denver, CO', 'New York, NY'])[1 + (generate_series % 5)],
  'A sustainable business focused on making positive impact.',
  (ARRAY['verified', 'pending', 'under_review'])[1 + (generate_series % 3)],
  FLOOR(RANDOM() * 5),
  ROUND((RANDOM() * 50000)::NUMERIC, 2),
  NOW() - (generate_series || ' days')::INTERVAL
FROM generate_series(1, 20)
WHERE NOT EXISTS (SELECT 1 FROM public.businesses LIMIT 1);
