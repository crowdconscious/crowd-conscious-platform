-- Setup Sponsorships Table
-- Run this in your Supabase SQL Editor to enable sponsorship tracking in admin dashboard

-- Create sponsorships table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.sponsorships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE, -- Simplified to use profiles
  community_id uuid REFERENCES public.communities(id) ON DELETE CASCADE,
  need_id uuid REFERENCES public.community_needs(id) ON DELETE CASCADE,
  amount bigint NOT NULL CHECK (amount > 0), -- Amount in cents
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
  completed_at timestamptz
);

-- Add some sample data for testing
INSERT INTO public.sponsorships (brand_id, community_id, amount, platform_fee, net_amount, payment_status) 
VALUES 
  ((SELECT id FROM public.profiles WHERE user_type = 'brand' LIMIT 1), 
   (SELECT id FROM public.communities LIMIT 1),
   150000, 22500, 127500, 'completed'), -- $1500 sponsorship, $225 platform fee
  ((SELECT id FROM public.profiles WHERE user_type = 'brand' LIMIT 1), 
   (SELECT id FROM public.communities ORDER BY created_at DESC LIMIT 1),
   250000, 37500, 212500, 'completed'), -- $2500 sponsorship, $375 platform fee
  ((SELECT id FROM public.profiles WHERE user_type = 'brand' LIMIT 1), 
   (SELECT id FROM public.communities ORDER BY member_count DESC LIMIT 1),
   100000, 15000, 85000, 'pending') -- $1000 sponsorship, $150 platform fee
ON CONFLICT DO NOTHING;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_sponsorships_brand_id ON public.sponsorships(brand_id);
CREATE INDEX IF NOT EXISTS idx_sponsorships_community_id ON public.sponsorships(community_id);
CREATE INDEX IF NOT EXISTS idx_sponsorships_payment_status ON public.sponsorships(payment_status);

-- Enable RLS
ALTER TABLE public.sponsorships ENABLE ROW LEVEL SECURITY;

-- Add basic RLS policies
CREATE POLICY "Public can view completed sponsorships" ON public.sponsorships
  FOR SELECT USING (payment_status = 'completed');

CREATE POLICY "Admins can manage all sponsorships" ON public.sponsorships
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND user_type = 'admin'
    )
  );

-- Output success message
SELECT 'Sponsorships table setup complete! Admin dashboard revenue tracking now available.' as status;
