-- Community Image System Enhancement
-- Create separate buckets for community logos and event/challenge images
-- Update schema to support logo_url distinct from general images

-- ============================================= 
-- STORAGE BUCKETS
-- ============================================= 

-- Create community-logos bucket for profile/logo images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'community-logos', 
  'community-logos', 
  true, 
  2097152, -- 2MB limit for logos
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
) ON CONFLICT (id) DO NOTHING;

-- Create community-content bucket for event/challenge images  
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'community-content', 
  'community-content', 
  true, 
  10485760, -- 10MB limit for content
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
) ON CONFLICT (id) DO NOTHING;

-- ============================================= 
-- STORAGE POLICIES - COMMUNITY LOGOS
-- ============================================= 

-- Anyone can view community logos
CREATE POLICY "Anyone can view community logos" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'community-logos');

-- Community creators/admins can upload logos
CREATE POLICY "Community admins can upload logos" 
ON storage.objects FOR INSERT 
WITH CHECK (
  bucket_id = 'community-logos' 
  AND auth.uid() IS NOT NULL
  AND (
    -- Check if user is creator/admin of the community (folder name = community_id)
    EXISTS (
      SELECT 1 FROM public.community_stakeholders cs
      JOIN public.communities c ON c.id = cs.community_id
      WHERE cs.user_id = auth.uid()
      AND cs.role IN ('founder', 'admin')
      AND c.id::text = (storage.foldername(name))[1]
    )
    OR
    -- Allow during creation (temporary files without folder structure)
    array_length(storage.foldername(name), 1) IS NULL
  )
);

-- Community admins can update their logos
CREATE POLICY "Community admins can update logos" 
ON storage.objects FOR UPDATE 
USING (
  bucket_id = 'community-logos' 
  AND auth.uid() IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.community_stakeholders cs
    JOIN public.communities c ON c.id = cs.community_id
    WHERE cs.user_id = auth.uid()
    AND cs.role IN ('founder', 'admin')
    AND c.id::text = (storage.foldername(name))[1]
  )
);

-- Community admins can delete their logos
CREATE POLICY "Community admins can delete logos" 
ON storage.objects FOR DELETE 
USING (
  bucket_id = 'community-logos' 
  AND auth.uid() IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.community_stakeholders cs
    JOIN public.communities c ON c.id = cs.community_id
    WHERE cs.user_id = auth.uid()
    AND cs.role IN ('founder', 'admin')
    AND c.id::text = (storage.foldername(name))[1]
  )
);

-- ============================================= 
-- STORAGE POLICIES - COMMUNITY CONTENT
-- ============================================= 

-- Anyone can view community content
CREATE POLICY "Anyone can view community content" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'community-content');

-- Community members can upload content
CREATE POLICY "Community members can upload content" 
ON storage.objects FOR INSERT 
WITH CHECK (
  bucket_id = 'community-content' 
  AND auth.uid() IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.community_stakeholders cs
    WHERE cs.user_id = auth.uid()
    AND cs.community_id::text = (storage.foldername(name))[1]
    AND cs.is_active = true
  )
);

-- Content uploaders can update their own content
CREATE POLICY "Users can update their own community content" 
ON storage.objects FOR UPDATE 
USING (
  bucket_id = 'community-content' 
  AND auth.uid()::text = (storage.foldername(name))[2]
);

-- Content uploaders can delete their own content, admins can delete any
CREATE POLICY "Users can delete own content, admins can delete any" 
ON storage.objects FOR DELETE 
USING (
  bucket_id = 'community-content' 
  AND auth.uid() IS NOT NULL
  AND (
    -- User can delete their own content
    auth.uid()::text = (storage.foldername(name))[2]
    OR
    -- Community admin can delete any content in their community
    EXISTS (
      SELECT 1 FROM public.community_stakeholders cs
      WHERE cs.user_id = auth.uid()
      AND cs.role IN ('founder', 'admin')
      AND cs.community_id::text = (storage.foldername(name))[1]
    )
  )
);

-- ============================================= 
-- SCHEMA UPDATES
-- ============================================= 

-- Add logo_url field to communities table if not present
ALTER TABLE public.communities 
ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- Add indexes for logo URL
CREATE INDEX IF NOT EXISTS idx_communities_logo 
ON public.communities(logo_url) WHERE logo_url IS NOT NULL;

-- Update community creation function to handle logo_url
DROP FUNCTION IF EXISTS handle_community_creation(text, text, uuid, text[], text, jsonb, jsonb, text, numeric, numeric);

CREATE OR REPLACE FUNCTION handle_community_creation(
  p_name text,
  p_description text,
  p_creator_id uuid,
  p_core_values text[],
  p_image_url text DEFAULT NULL,
  p_logo_url text DEFAULT NULL,
  p_invitation_rules jsonb DEFAULT '{"type": "open"}'::jsonb,
  p_questionnaire jsonb DEFAULT NULL,
  p_location_address text DEFAULT NULL,
  p_location_latitude numeric DEFAULT NULL,
  p_location_longitude numeric DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_community_id uuid;
  v_location_point geography;
BEGIN
  -- Validate core values (at least 3)
  IF array_length(p_core_values, 1) < 3 THEN
    RAISE EXCEPTION 'At least 3 core values required';
  END IF;

  -- Create geography point from coordinates if provided
  IF p_location_latitude IS NOT NULL AND p_location_longitude IS NOT NULL THEN
    v_location_point := ST_SetSRID(ST_MakePoint(p_location_longitude, p_location_latitude), 4326)::geography;
  END IF;

  -- Create community with location and image data
  INSERT INTO communities (
    name, description, creator_id, core_values, 
    image_url, logo_url, invitation_rules, member_count,
    location_address, location_coordinates
  ) VALUES (
    p_name, p_description, p_creator_id, p_core_values,
    p_image_url, p_logo_url, p_invitation_rules, 1,
    p_location_address, v_location_point
  ) RETURNING id INTO v_community_id;

  -- Add creator as founder in community_stakeholders
  INSERT INTO community_stakeholders (
    community_id, user_id, role, voting_power
  ) VALUES (
    v_community_id, p_creator_id, 'founder', 10
  );

  -- Create questionnaire if provided
  IF p_questionnaire IS NOT NULL THEN
    INSERT INTO community_questionnaires (
      community_id, questions, passing_score
    ) VALUES (
      v_community_id, 
      p_questionnaire->'questions', 
      COALESCE((p_questionnaire->>'passing_score')::integer, 70)
    );
  END IF;

  RETURN v_community_id;
END;
$$;

-- Function to update community logo
CREATE OR REPLACE FUNCTION update_community_logo(
  community_id uuid,
  logo_url text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE communities
  SET logo_url = update_community_logo.logo_url,
      updated_at = NOW()
  WHERE id = community_id;
END;
$$;

-- Add comments for documentation
COMMENT ON FUNCTION handle_community_creation IS 
'Creates a new community with logo, location data, stakeholder relationship, and optional questionnaire';

COMMENT ON FUNCTION update_community_logo IS 
'Updates a community logo URL';

COMMENT ON COLUMN communities.logo_url IS 
'Community logo/profile image URL - displayed in cards and headers';

COMMENT ON COLUMN communities.image_url IS 
'Community cover/banner image URL - used for hero sections';
