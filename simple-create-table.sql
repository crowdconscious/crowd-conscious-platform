-- Simple table creation for community_stakeholders
-- Run this first in Supabase SQL editor

CREATE TABLE IF NOT EXISTS public.community_stakeholders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID NOT NULL,
  user_id UUID NOT NULL,
  role TEXT DEFAULT 'member',
  voting_power INTEGER DEFAULT 1,
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(community_id, user_id)
);

-- Add foreign key constraint (if communities table exists)
ALTER TABLE public.community_stakeholders 
ADD CONSTRAINT fk_community_stakeholders_community 
FOREIGN KEY (community_id) REFERENCES public.communities(id) ON DELETE CASCADE;
