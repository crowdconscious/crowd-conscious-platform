-- Create the missing community_stakeholders table
-- This is the correct table for community membership that the app expects

-- First, create the table
CREATE TABLE IF NOT EXISTS public.community_stakeholders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  role TEXT DEFAULT 'member', -- member, moderator, admin, founder
  voting_power INTEGER DEFAULT 1,
  join_date TIMESTAMPTZ DEFAULT NOW(),
  joined_at TIMESTAMPTZ DEFAULT NOW(), -- Alias for join_date
  application_message TEXT,
  application_status TEXT DEFAULT 'approved', -- pending, approved, rejected
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(community_id, user_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_stakeholders_community ON public.community_stakeholders(community_id);
CREATE INDEX IF NOT EXISTS idx_stakeholders_user ON public.community_stakeholders(user_id);
CREATE INDEX IF NOT EXISTS idx_stakeholders_active ON public.community_stakeholders(is_active) WHERE is_active = true;

-- Enable Row Level Security
ALTER TABLE public.community_stakeholders ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Community members can view stakeholders" 
ON public.community_stakeholders 
FOR SELECT 
USING (
  user_id = auth.uid() OR 
  EXISTS (
    SELECT 1 FROM public.community_stakeholders cs 
    WHERE cs.community_id = community_stakeholders.community_id 
    AND cs.user_id = auth.uid()
    AND cs.is_active = true
  )
);

CREATE POLICY "Users can join communities" 
ON public.community_stakeholders 
FOR INSERT 
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own membership" 
ON public.community_stakeholders 
FOR UPDATE 
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Community admins can manage members" 
ON public.community_stakeholders 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.community_stakeholders cs 
    WHERE cs.community_id = community_stakeholders.community_id 
    AND cs.user_id = auth.uid()
    AND cs.role IN ('admin', 'founder')
    AND cs.is_active = true
  )
);

-- Now safely migrate data from community_members if it exists
DO $$
BEGIN
  -- Check if community_members table exists
  IF EXISTS (SELECT 1 FROM information_schema.tables 
             WHERE table_schema = 'public' 
             AND table_name = 'community_members') THEN
    
    -- Insert existing community_members into community_stakeholders
    INSERT INTO community_stakeholders (
      community_id,
      user_id,
      role,
      voting_power,
      joined_at,
      is_active,
      created_at
    )
    SELECT 
      cm.community_id,
      cm.user_id,
      COALESCE(cm.role, 'member') as role,
      COALESCE(cm.voting_power, 1) as voting_power,
      COALESCE(cm.joined_at, cm.created_at, NOW()) as joined_at,
      COALESCE(cm.is_active, true) as is_active,
      COALESCE(cm.created_at, NOW()) as created_at
    FROM community_members cm
    WHERE NOT EXISTS (
      SELECT 1 FROM community_stakeholders cs 
      WHERE cs.community_id = cm.community_id 
      AND cs.user_id = cm.user_id
    );
    
    RAISE NOTICE 'Migrated data from community_members to community_stakeholders';
  ELSE
    RAISE NOTICE 'community_members table does not exist, skipping migration';
  END IF;
END $$;

-- Update community creators to have 'founder' role
UPDATE community_stakeholders 
SET role = 'founder', voting_power = 10
WHERE user_id IN (
  SELECT creator_id 
  FROM communities 
  WHERE communities.id = community_stakeholders.community_id
)
AND role = 'member';

-- Show the results
SELECT 
  c.name as community_name,
  cs.role,
  cs.voting_power,
  cs.is_active,
  cs.joined_at
FROM community_stakeholders cs
JOIN communities c ON c.id = cs.community_id
ORDER BY c.name, cs.joined_at;
