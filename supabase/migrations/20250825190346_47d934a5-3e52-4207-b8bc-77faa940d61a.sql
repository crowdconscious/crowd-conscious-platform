-- Create reward/token economy tables

-- Community reward pools to track total available rewards per community
CREATE TABLE public.community_reward_pools (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  community_id UUID NOT NULL,
  total_pool_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  available_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  pending_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  distributed_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  last_distribution_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Brand partnerships revenue tracking
CREATE TABLE public.brand_partnerships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  community_id UUID NOT NULL,
  brand_name TEXT NOT NULL,
  partnership_type TEXT NOT NULL DEFAULT 'premium_access',
  revenue_amount DECIMAL(12,2) NOT NULL,
  platform_commission DECIMAL(12,2) NOT NULL,
  community_share DECIMAL(12,2) NOT NULL,
  commission_rate DECIMAL(5,4) NOT NULL DEFAULT 0.125, -- 12.5% default
  payment_status TEXT NOT NULL DEFAULT 'pending',
  payment_date TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Member rewards tracking individual earnings
CREATE TABLE public.member_rewards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  community_id UUID NOT NULL,
  user_id UUID NOT NULL,
  total_earned DECIMAL(12,2) NOT NULL DEFAULT 0,
  available_balance DECIMAL(12,2) NOT NULL DEFAULT 0,
  pending_balance DECIMAL(12,2) NOT NULL DEFAULT 0,
  lifetime_payouts DECIMAL(12,2) NOT NULL DEFAULT 0,
  last_activity_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(community_id, user_id)
);

-- Activity-based reward tracking
CREATE TABLE public.member_activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  community_id UUID NOT NULL,
  user_id UUID NOT NULL,
  activity_type TEXT NOT NULL, -- 'validation_participation', 'accurate_validation', 'leadership_action', 'referral'
  activity_description TEXT,
  points_earned INTEGER NOT NULL DEFAULT 0,
  reward_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
  is_processed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Reward transactions and payout history
CREATE TABLE public.reward_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  community_id UUID NOT NULL,
  user_id UUID NOT NULL,
  transaction_type TEXT NOT NULL, -- 'earning', 'payout', 'bonus'
  amount DECIMAL(12,2) NOT NULL,
  stripe_transfer_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'completed', 'failed'
  description TEXT,
  metadata JSONB DEFAULT '{}',
  processed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Member payout accounts for Stripe integration
CREATE TABLE public.member_payout_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  stripe_connect_account_id TEXT,
  account_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'active', 'restricted'
  minimum_payout_threshold DECIMAL(12,2) NOT NULL DEFAULT 25.00,
  payout_method TEXT NOT NULL DEFAULT 'stripe_transfer',
  account_details JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.community_reward_pools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brand_partnerships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.member_payout_accounts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for community_reward_pools
CREATE POLICY "Community members can view reward pools" ON public.community_reward_pools
  FOR SELECT USING (
    is_community_member(auth.uid(), community_id) OR 
    has_role(auth.uid(), 'admin'::user_role)
  );

CREATE POLICY "Community managers can update reward pools" ON public.community_reward_pools
  FOR ALL USING (
    can_moderate_community(auth.uid(), community_id) OR 
    has_role(auth.uid(), 'admin'::user_role)
  );

-- RLS Policies for brand_partnerships
CREATE POLICY "Community managers can manage partnerships" ON public.brand_partnerships
  FOR ALL USING (
    can_moderate_community(auth.uid(), community_id) OR 
    has_role(auth.uid(), 'admin'::user_role)
  );

-- RLS Policies for member_rewards
CREATE POLICY "Users can view their own rewards" ON public.member_rewards
  FOR SELECT USING (
    auth.uid() = user_id OR 
    can_moderate_community(auth.uid(), community_id) OR 
    has_role(auth.uid(), 'admin'::user_role)
  );

CREATE POLICY "System can update member rewards" ON public.member_rewards
  FOR ALL USING (
    can_moderate_community(auth.uid(), community_id) OR 
    has_role(auth.uid(), 'admin'::user_role)
  );

-- RLS Policies for member_activities
CREATE POLICY "Users can view their own activities" ON public.member_activities
  FOR SELECT USING (
    auth.uid() = user_id OR 
    can_moderate_community(auth.uid(), community_id) OR 
    has_role(auth.uid(), 'admin'::user_role)
  );

CREATE POLICY "System can manage activities" ON public.member_activities
  FOR ALL USING (
    can_moderate_community(auth.uid(), community_id) OR 
    has_role(auth.uid(), 'admin'::user_role)
  );

-- RLS Policies for reward_transactions
CREATE POLICY "Users can view their own transactions" ON public.reward_transactions
  FOR SELECT USING (
    auth.uid() = user_id OR 
    can_moderate_community(auth.uid(), community_id) OR 
    has_role(auth.uid(), 'admin'::user_role)
  );

CREATE POLICY "System can manage transactions" ON public.reward_transactions
  FOR ALL USING (
    can_moderate_community(auth.uid(), community_id) OR 
    has_role(auth.uid(), 'admin'::user_role)
  );

-- RLS Policies for member_payout_accounts
CREATE POLICY "Users can manage their own payout accounts" ON public.member_payout_accounts
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all payout accounts" ON public.member_payout_accounts
  FOR SELECT USING (has_role(auth.uid(), 'admin'::user_role));

-- Functions for reward calculations
CREATE OR REPLACE FUNCTION public.calculate_member_rewards(p_community_id UUID, p_user_id UUID)
RETURNS DECIMAL(12,2)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  total_rewards DECIMAL(12,2) := 0;
BEGIN
  -- Calculate total unprocessed rewards
  SELECT COALESCE(SUM(reward_amount), 0) INTO total_rewards
  FROM public.member_activities
  WHERE community_id = p_community_id 
    AND user_id = p_user_id 
    AND is_processed = false;
    
  RETURN total_rewards;
END;
$$;

-- Function to process reward distribution
CREATE OR REPLACE FUNCTION public.process_reward_distribution(p_community_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  processed_count INTEGER := 0;
  activity_rec RECORD;
BEGIN
  -- Process all unprocessed activities
  FOR activity_rec IN 
    SELECT * FROM public.member_activities 
    WHERE community_id = p_community_id AND is_processed = false
  LOOP
    -- Update member rewards
    INSERT INTO public.member_rewards (community_id, user_id, total_earned, available_balance)
    VALUES (p_community_id, activity_rec.user_id, activity_rec.reward_amount, activity_rec.reward_amount)
    ON CONFLICT (community_id, user_id) 
    DO UPDATE SET 
      total_earned = member_rewards.total_earned + activity_rec.reward_amount,
      available_balance = member_rewards.available_balance + activity_rec.reward_amount,
      updated_at = now();
    
    -- Mark activity as processed
    UPDATE public.member_activities 
    SET is_processed = true 
    WHERE id = activity_rec.id;
    
    processed_count := processed_count + 1;
  END LOOP;
  
  RETURN processed_count;
END;
$$;

-- Trigger to update updated_at timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_community_reward_pools_updated_at 
  BEFORE UPDATE ON public.community_reward_pools 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_brand_partnerships_updated_at 
  BEFORE UPDATE ON public.brand_partnerships 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_member_rewards_updated_at 
  BEFORE UPDATE ON public.member_rewards 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_member_payout_accounts_updated_at 
  BEFORE UPDATE ON public.member_payout_accounts 
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();