-- Insert test communities if they don't exist
INSERT INTO public.certifications (name, description, created_by, is_published, created_at)
SELECT 
  'Local Environmental Initiative',
  'Working together to create a more sustainable local environment through community action and education.',
  (SELECT id FROM auth.users LIMIT 1),
  true,
  now()
WHERE NOT EXISTS (
  SELECT 1 FROM public.certifications WHERE name = 'Local Environmental Initiative'
);

INSERT INTO public.certifications (name, description, created_by, is_published, created_at)
SELECT 
  'Youth Development Program',
  'Empowering local youth through mentorship, education, and community engagement opportunities.',
  (SELECT id FROM auth.users LIMIT 1),
  true,
  now()
WHERE NOT EXISTS (
  SELECT 1 FROM public.certifications WHERE name = 'Youth Development Program'
);

-- Create function to join a community (certification)
CREATE OR REPLACE FUNCTION join_community(p_user_id uuid, p_community_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
BEGIN
  -- Check if user is already a member
  IF EXISTS (
    SELECT 1 FROM public.community_members 
    WHERE user_id = p_user_id AND community_id = p_community_id
  ) THEN
    RETURN jsonb_build_object('success', false, 'message', 'Already a member of this community');
  END IF;

  -- Add user to community
  INSERT INTO public.community_members (user_id, community_id, role, joined_at)
  VALUES (p_user_id, p_community_id, 'member', now());

  RETURN jsonb_build_object('success', true, 'message', 'Successfully joined community');
EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object('success', false, 'message', SQLERRM);
END;
$$;