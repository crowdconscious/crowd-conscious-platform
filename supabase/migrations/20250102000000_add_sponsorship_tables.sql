-- Create sponsorships table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.sponsorships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id uuid REFERENCES public.brand_profiles(id) ON DELETE CASCADE,
  community_id uuid REFERENCES public.communities(id) ON DELETE CASCADE,
  need_id uuid REFERENCES public.community_needs(id) ON DELETE CASCADE,
  amount bigint NOT NULL CHECK (amount > 0),
  platform_fee bigint DEFAULT 0,
  stripe_fee bigint DEFAULT 0,
  net_amount bigint NOT NULL CHECK (net_amount > 0),
  currency text DEFAULT 'USD',
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'processing', 'completed', 'failed', 'canceled', 'refunded')),
  stripe_payment_id text,
  payment_method text,
  failure_reason text,
  impact_report_due timestamptz,
  impact_report_submitted boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  CONSTRAINT valid_amounts CHECK (amount = platform_fee + net_amount)
);

-- Create activity logs table for tracking sponsorship events
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  action text NOT NULL,
  details jsonb,
  created_at timestamptz DEFAULT now()
);

-- Create brand_profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.brand_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) UNIQUE NOT NULL,
  company_name text NOT NULL,
  industry text,
  website text,
  description text,
  logo_url text,
  verification_status text DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
  verification_documents jsonb,
  sustainability_commitments text[],
  total_sponsored bigint DEFAULT 0,
  communities_supported integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Function to increment brand statistics
CREATE OR REPLACE FUNCTION increment_brand_stats(brand_id uuid, amount_sponsored bigint)
RETURNS void AS $$
BEGIN
  UPDATE public.brand_profiles
  SET 
    total_sponsored = COALESCE(total_sponsored, 0) + amount_sponsored,
    communities_supported = (
      SELECT COUNT(DISTINCT community_id)
      FROM public.sponsorships
      WHERE brand_id = increment_brand_stats.brand_id
        AND payment_status = 'completed'
    ),
    updated_at = now()
  WHERE id = increment_brand_stats.brand_id;
END;
$$ LANGUAGE plpgsql;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_sponsorships_brand_id ON public.sponsorships(brand_id);
CREATE INDEX IF NOT EXISTS idx_sponsorships_community_id ON public.sponsorships(community_id);
CREATE INDEX IF NOT EXISTS idx_sponsorships_need_id ON public.sponsorships(need_id);
CREATE INDEX IF NOT EXISTS idx_sponsorships_payment_status ON public.sponsorships(payment_status);
CREATE INDEX IF NOT EXISTS idx_sponsorships_stripe_payment_id ON public.sponsorships(stripe_payment_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_community_id ON public.activity_logs(community_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_user_id ON public.activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_action ON public.activity_logs(action);
CREATE INDEX IF NOT EXISTS idx_brand_profiles_user_id ON public.brand_profiles(user_id);

-- Enable RLS
ALTER TABLE public.sponsorships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for sponsorships
CREATE POLICY "Brands can view their own sponsorships" ON public.sponsorships
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.brand_profiles bp
      WHERE bp.id = sponsorships.brand_id
        AND bp.user_id = auth.uid()
    )
  );

CREATE POLICY "Community founders can view sponsorships for their communities" ON public.sponsorships
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.communities c
      WHERE c.id = sponsorships.community_id
        AND c.founder_id = auth.uid()
    )
  );

CREATE POLICY "Brands can create sponsorships" ON public.sponsorships
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.brand_profiles bp
      WHERE bp.id = sponsorships.brand_id
        AND bp.user_id = auth.uid()
    )
  );

CREATE POLICY "System can update sponsorships for webhooks" ON public.sponsorships
  FOR UPDATE USING (true) WITH CHECK (true);

-- RLS Policies for activity logs
CREATE POLICY "Community members can view community activity logs" ON public.activity_logs
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.community_members cm
      WHERE cm.community_id = activity_logs.community_id
        AND cm.user_id = auth.uid()
    )
  );

CREATE POLICY "System can insert activity logs" ON public.activity_logs
  FOR INSERT WITH CHECK (true);

-- RLS Policies for brand profiles
CREATE POLICY "Brands can view and update their own profile" ON public.brand_profiles
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE POLICY "Public can view verified brand profiles" ON public.brand_profiles
  FOR SELECT USING (verification_status = 'verified');

-- Add triggers for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_brand_profiles_updated_at
  BEFORE UPDATE ON public.brand_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add columns to community_needs if they don't exist
ALTER TABLE public.community_needs 
  ADD COLUMN IF NOT EXISTS last_funded_at timestamptz,
  ADD COLUMN IF NOT EXISTS funding_percentage numeric DEFAULT 0;

-- Function to calculate funding percentage
CREATE OR REPLACE FUNCTION calculate_funding_percentage()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.funding_goal > 0 THEN
    NEW.funding_percentage = (COALESCE(NEW.current_funding, 0)::numeric / NEW.funding_goal::numeric) * 100;
  ELSE
    NEW.funding_percentage = 0;
  END IF;
  
  -- Auto-update status based on funding
  IF NEW.funding_percentage >= 100 AND NEW.status = 'active' THEN
    NEW.status = 'funded';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger to automatically calculate funding percentage
DROP TRIGGER IF EXISTS trigger_calculate_funding_percentage ON public.community_needs;
CREATE TRIGGER trigger_calculate_funding_percentage
  BEFORE INSERT OR UPDATE ON public.community_needs
  FOR EACH ROW
  EXECUTE FUNCTION calculate_funding_percentage();

-- Add webhook logs table for debugging
CREATE TABLE IF NOT EXISTS public.webhook_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  stripe_event_id text,
  payload jsonb,
  processed boolean DEFAULT false,
  error_message text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_webhook_logs_event_type ON public.webhook_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_stripe_event_id ON public.webhook_logs(stripe_event_id);
CREATE INDEX IF NOT EXISTS idx_webhook_logs_processed ON public.webhook_logs(processed);


