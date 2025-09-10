-- Create communities table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.communities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  creator_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  core_values text[],
  member_count integer DEFAULT 1,
  is_active boolean DEFAULT true,
  invitation_rules jsonb DEFAULT '{"type": "open"}'::jsonb,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create community_stakeholders table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.community_stakeholders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id uuid REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  role text DEFAULT 'member',
  voting_power integer DEFAULT 1,
  joined_at timestamp with time zone DEFAULT now(),
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(community_id, user_id)
);

-- Enable RLS on both tables
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_stakeholders ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist and recreate them
DROP POLICY IF EXISTS "Anyone can view active communities" ON public.communities;
DROP POLICY IF EXISTS "Creators can manage their communities" ON public.communities;
DROP POLICY IF EXISTS "Authenticated users can create communities" ON public.communities;
DROP POLICY IF EXISTS "Community members can view stakeholders" ON public.community_stakeholders;
DROP POLICY IF EXISTS "Users can join communities" ON public.community_stakeholders;
DROP POLICY IF EXISTS "Users can leave communities" ON public.community_stakeholders;

-- Create RLS policies for communities table
CREATE POLICY "Anyone can view active communities" 
ON public.communities 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Creators can manage their communities" 
ON public.communities 
FOR ALL 
USING (creator_id = auth.uid())
WITH CHECK (creator_id = auth.uid());

CREATE POLICY "Authenticated users can create communities" 
ON public.communities 
FOR INSERT 
TO authenticated
WITH CHECK (creator_id = auth.uid());

-- Create RLS policies for community_stakeholders table
CREATE POLICY "Community members can view stakeholders" 
ON public.community_stakeholders 
FOR SELECT 
USING (
  user_id = auth.uid() OR 
  EXISTS (
    SELECT 1 FROM public.community_stakeholders cs 
    WHERE cs.community_id = community_stakeholders.community_id 
    AND cs.user_id = auth.uid()
  )
);

CREATE POLICY "Users can join communities" 
ON public.community_stakeholders 
FOR INSERT 
TO authenticated
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can leave communities" 
ON public.community_stakeholders 
FOR DELETE 
USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_communities_creator ON public.communities(creator_id);
CREATE INDEX IF NOT EXISTS idx_communities_active ON public.communities(is_active);
CREATE INDEX IF NOT EXISTS idx_community_stakeholders_community ON public.community_stakeholders(community_id);
CREATE INDEX IF NOT EXISTS idx_community_stakeholders_user ON public.community_stakeholders(user_id);