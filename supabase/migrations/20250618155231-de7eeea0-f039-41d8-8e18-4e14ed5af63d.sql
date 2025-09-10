
-- Create enum for user tiers
CREATE TYPE public.user_tier AS ENUM ('free', 'pro', 'premium');

-- Create user_tiers table to track tier history and features
CREATE TABLE public.user_tiers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tier public.user_tier NOT NULL DEFAULT 'free',
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, is_active) -- Only one active tier per user
);

-- Create tier_features table to define what each tier can do
CREATE TABLE public.tier_features (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tier public.user_tier NOT NULL,
  feature_name TEXT NOT NULL,
  feature_limit INTEGER NULL, -- NULL means unlimited
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(tier, feature_name)
);

-- Insert default tier features
INSERT INTO public.tier_features (tier, feature_name, feature_limit, is_enabled) VALUES
-- Free tier limits
('free', 'polls_per_month', 3, true),
('free', 'events_per_month', 1, true),
('free', 'business_locations', 1, true),
('free', 'team_members', 1, true),
('free', 'certification_applications', 1, true),
('free', 'shareable_links', 5, true),
('free', 'analytics_access', NULL, false),
('free', 'priority_support', NULL, false),

-- Pro tier limits
('pro', 'polls_per_month', 20, true),
('pro', 'events_per_month', 10, true),
('pro', 'business_locations', 3, true),
('pro', 'team_members', 20, true),
('pro', 'certification_applications', 5, true),
('pro', 'shareable_links', 50, true),
('pro', 'analytics_access', NULL, true),
('pro', 'priority_support', NULL, false),

-- Premium tier limits  
('premium', 'polls_per_month', NULL, true), -- unlimited
('premium', 'events_per_month', NULL, true), -- unlimited
('premium', 'business_locations', NULL, true), -- unlimited
('premium', 'team_members', NULL, true), -- unlimited
('premium', 'certification_applications', NULL, true), -- unlimited
('premium', 'shareable_links', NULL, true), -- unlimited
('premium', 'analytics_access', NULL, true),
('premium', 'priority_support', NULL, true);

-- Create usage_tracking table to monitor user activity against limits
CREATE TABLE public.usage_tracking (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  feature_name TEXT NOT NULL,
  usage_count INTEGER NOT NULL DEFAULT 0,
  period_start TIMESTAMPTZ NOT NULL,
  period_end TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, feature_name, period_start)
);

-- Enable RLS on new tables
ALTER TABLE public.user_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tier_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_tracking ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_tiers
CREATE POLICY "Users can view their own tier info"
  ON public.user_tiers
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all tier info"
  ON public.user_tiers
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage tier assignments"
  ON public.user_tiers
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- RLS policies for tier_features (read-only for users)
CREATE POLICY "Anyone can view tier features"
  ON public.tier_features
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage tier features"
  ON public.tier_features
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- RLS policies for usage_tracking
CREATE POLICY "Users can view their own usage"
  ON public.usage_tracking
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own usage"
  ON public.usage_tracking
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all usage"
  ON public.usage_tracking
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Create function to get user's current tier
CREATE OR REPLACE FUNCTION public.get_user_tier(p_user_id UUID)
RETURNS public.user_tier
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT COALESCE(
    (SELECT tier FROM public.user_tiers 
     WHERE user_id = p_user_id 
     AND is_active = true 
     AND (expires_at IS NULL OR expires_at > now())
     ORDER BY started_at DESC 
     LIMIT 1),
    'free'::public.user_tier
  );
$$;

-- Create function to check if user can perform action
CREATE OR REPLACE FUNCTION public.can_user_perform_action(
  p_user_id UUID,
  p_feature_name TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  user_tier public.user_tier;
  feature_limit INTEGER;
  current_usage INTEGER;
  period_start TIMESTAMPTZ;
  period_end TIMESTAMPTZ;
BEGIN
  -- Get user's current tier
  user_tier := public.get_user_tier(p_user_id);
  
  -- Get feature limit for this tier
  SELECT tf.feature_limit INTO feature_limit
  FROM public.tier_features tf
  WHERE tf.tier = user_tier 
  AND tf.feature_name = p_feature_name
  AND tf.is_enabled = true;
  
  -- If feature not found or disabled, deny access
  IF feature_limit IS NULL AND NOT EXISTS (
    SELECT 1 FROM public.tier_features 
    WHERE tier = user_tier 
    AND feature_name = p_feature_name 
    AND is_enabled = true
  ) THEN
    RETURN false;
  END IF;
  
  -- If unlimited (feature_limit IS NULL), allow
  IF feature_limit IS NULL THEN
    RETURN true;
  END IF;
  
  -- Calculate current month period
  period_start := date_trunc('month', now());
  period_end := period_start + interval '1 month';
  
  -- Get current usage for this month
  SELECT COALESCE(usage_count, 0) INTO current_usage
  FROM public.usage_tracking
  WHERE user_id = p_user_id
  AND feature_name = p_feature_name
  AND period_start = date_trunc('month', now());
  
  -- Check if under limit
  RETURN current_usage < feature_limit;
END;
$$;

-- Create function to increment usage
CREATE OR REPLACE FUNCTION public.increment_usage(
  p_user_id UUID,
  p_feature_name TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  period_start TIMESTAMPTZ;
  period_end TIMESTAMPTZ;
BEGIN
  period_start := date_trunc('month', now());
  period_end := period_start + interval '1 month';
  
  INSERT INTO public.usage_tracking (
    user_id, 
    feature_name, 
    usage_count, 
    period_start, 
    period_end,
    updated_at
  )
  VALUES (
    p_user_id, 
    p_feature_name, 
    1, 
    period_start, 
    period_end,
    now()
  )
  ON CONFLICT (user_id, feature_name, period_start)
  DO UPDATE SET 
    usage_count = public.usage_tracking.usage_count + 1,
    updated_at = now();
END;
$$;

-- Create trigger to auto-assign free tier to new users
CREATE OR REPLACE FUNCTION public.assign_default_tier()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.user_tiers (user_id, tier, is_active)
  VALUES (NEW.id, 'free', true);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_user_created_assign_tier
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.assign_default_tier();
