-- Comprehensive seed data for testing the Communities page
-- This script creates diverse sample communities to test all functionality

-- Note: In a real application, users would be created through the signup process
-- For demo purposes, we'll create communities and test users

-- First, create some test users to act as community creators
INSERT INTO public.users (
  auth_user_id,
  email,
  user_type,
  first_name,
  last_name,
  company_name,
  is_active,
  email_verified
) VALUES 
(
  gen_random_uuid(),
  'sarah.green@example.com',
  'individual',
  'Sarah',
  'Green',
  NULL,
  true,
  true
),
(
  gen_random_uuid(),
  'marcus.clean@example.com',
  'individual',
  'Marcus',
  'Clean',
  NULL,
  true,
  true
),
(
  gen_random_uuid(),
  'eco.solutions@company.com',
  'brand',
  'Alex',
  'Rivera',
  'EcoSolutions Corp',
  true,
  true
),
(
  gen_random_uuid(),
  'community.organizer@example.com',
  'individual',
  'Maya',
  'Patel',
  NULL,
  true,
  true
),
(
  gen_random_uuid(),
  'fair.trade@cooperative.org',
  'brand',
  'David',
  'Kim',
  'Fair Trade Cooperative',
  true,
  true
),
(
  gen_random_uuid(),
  'test.member1@example.com',
  'individual',
  'Jamie',
  'Wilson',
  NULL,
  true,
  true
),
(
  gen_random_uuid(),
  'test.member2@example.com',
  'individual',
  'Casey',
  'Taylor',
  NULL,
  true,
  true
),
(
  gen_random_uuid(),
  'test.member3@example.com',
  'individual',
  'Jordan',
  'Chen',
  NULL,
  true,
  true
)
ON CONFLICT (email) DO NOTHING;

-- Create diverse sample communities with real creators
DO $$
DECLARE
  sarah_id UUID;
  marcus_id UUID;
  alex_id UUID;
  maya_id UUID;
  david_id UUID;
  jamie_id UUID;
  casey_id UUID;
  jordan_id UUID;
  
  community1_id UUID;
  community2_id UUID;
  community3_id UUID;
  community4_id UUID;
  community5_id UUID;
  community6_id UUID;
  community7_id UUID;
BEGIN
  -- Get user IDs
  SELECT id INTO sarah_id FROM public.users WHERE email = 'sarah.green@example.com';
  SELECT id INTO marcus_id FROM public.users WHERE email = 'marcus.clean@example.com';
  SELECT id INTO alex_id FROM public.users WHERE email = 'eco.solutions@company.com';
  SELECT id INTO maya_id FROM public.users WHERE email = 'community.organizer@example.com';
  SELECT id INTO david_id FROM public.users WHERE email = 'fair.trade@cooperative.org';
  SELECT id INTO jamie_id FROM public.users WHERE email = 'test.member1@example.com';
  SELECT id INTO casey_id FROM public.users WHERE email = 'test.member2@example.com';
  SELECT id INTO jordan_id FROM public.users WHERE email = 'test.member3@example.com';

  -- Create diverse communities
  INSERT INTO public.communities (
    name,
    description,
    creator_id,
    core_values,
    membership_type,
    location_address,
    member_count,
    is_active,
    is_verified
  ) VALUES 
  (
    'Green Downtown Initiative',
    'Working together to make our downtown area more sustainable through clean air initiatives, zero waste programs, and community gardens. Join us for weekly cleanups and urban farming workshops.',
    sarah_id,
    ARRAY['clean_air', 'zero_waste', 'safe_cities']::core_value[],
    'open',
    'Downtown, San Francisco, CA',
    24,
    true,
    true
  ),
  (
    'Fair Trade Coffee Co-op',
    'Supporting local farmers and fair trade practices while building a sustainable coffee community. We source directly from small farms and promote ethical consumption.',
    david_id,
    ARRAY['fair_trade', 'clean_water', 'zero_waste']::core_value[],
    'application',
    'Mission District, San Francisco, CA',
    15,
    true,
    true
  ),
  (
    'Clean Water Action Group',
    'Protecting our local waterways and ensuring clean water access for all community members. We monitor water quality, organize beach cleanups, and advocate for policy change.',
    marcus_id,
    ARRAY['clean_water', 'clean_air', 'safe_cities']::core_value[],
    'open',
    'Berkeley, CA',
    42,
    true,
    true
  ),
  (
    'Zero Waste Neighborhood',
    'A residential community committed to achieving zero waste through composting, recycling, and mindful consumption. Perfect for families wanting to reduce their environmental impact.',
    maya_id,
    ARRAY['zero_waste', 'clean_air', 'fair_trade']::core_value[],
    'invite_only',
    'Palo Alto, CA',
    8,
    true,
    false
  ),
  (
    'Safe Streets Coalition',
    'Creating safer urban environments for pedestrians, cyclists, and families. We advocate for better street lighting, crosswalks, and community safety programs.',
    sarah_id,
    ARRAY['safe_cities', 'clean_air', 'fair_trade']::core_value[],
    'open',
    'Oakland, CA',
    31,
    true,
    true
  ),
  (
    'Eco Business Network',
    'A professional network for environmentally conscious businesses and entrepreneurs. Share resources, collaborate on projects, and build sustainable partnerships.',
    alex_id,
    ARRAY['fair_trade', 'clean_air', 'zero_waste', 'clean_water']::core_value[],
    'application',
    'San Jose, CA',
    67,
    true,
    true
  ),
  (
    'Community Garden Collective',
    'Growing fresh, organic food together while building community connections. All skill levels welcome - from beginners to master gardeners.',
    maya_id,
    ARRAY['clean_water', 'zero_waste', 'fair_trade']::core_value[],
    'open',
    'Santa Cruz, CA',
    19,
    true,
    false
  )
  RETURNING 
    CASE name 
      WHEN 'Green Downtown Initiative' THEN id 
    END,
    CASE name 
      WHEN 'Fair Trade Coffee Co-op' THEN id 
    END,
    CASE name 
      WHEN 'Clean Water Action Group' THEN id 
    END,
    CASE name 
      WHEN 'Zero Waste Neighborhood' THEN id 
    END,
    CASE name 
      WHEN 'Safe Streets Coalition' THEN id 
    END,
    CASE name 
      WHEN 'Eco Business Network' THEN id 
    END,
    CASE name 
      WHEN 'Community Garden Collective' THEN id 
    END
  INTO community1_id, community2_id, community3_id, community4_id, community5_id, community6_id, community7_id;

  -- Get the actual community IDs
  SELECT id INTO community1_id FROM public.communities WHERE name = 'Green Downtown Initiative';
  SELECT id INTO community2_id FROM public.communities WHERE name = 'Fair Trade Coffee Co-op';
  SELECT id INTO community3_id FROM public.communities WHERE name = 'Clean Water Action Group';
  SELECT id INTO community4_id FROM public.communities WHERE name = 'Zero Waste Neighborhood';
  SELECT id INTO community5_id FROM public.communities WHERE name = 'Safe Streets Coalition';
  SELECT id INTO community6_id FROM public.communities WHERE name = 'Eco Business Network';
  SELECT id INTO community7_id FROM public.communities WHERE name = 'Community Garden Collective';

  -- Add creators as admins to their communities
  INSERT INTO public.community_stakeholders (
    community_id,
    user_id,
    role,
    voting_power,
    application_status,
    is_active
  ) VALUES 
  (community1_id, sarah_id, 'admin', 5, 'approved', true),
  (community2_id, david_id, 'admin', 5, 'approved', true),
  (community3_id, marcus_id, 'admin', 5, 'approved', true),
  (community4_id, maya_id, 'admin', 5, 'approved', true),
  (community5_id, sarah_id, 'admin', 5, 'approved', true),
  (community6_id, alex_id, 'admin', 5, 'approved', true),
  (community7_id, maya_id, 'admin', 5, 'approved', true);

  -- Add members to communities to make them feel active
  INSERT INTO public.community_stakeholders (
    community_id,
    user_id,
    role,
    voting_power,
    application_status,
    is_active
  ) VALUES 
  -- Green Downtown Initiative members
  (community1_id, jamie_id, 'member', 1, 'approved', true),
  (community1_id, casey_id, 'member', 1, 'approved', true),
  (community1_id, jordan_id, 'moderator', 3, 'approved', true),
  (community1_id, marcus_id, 'member', 1, 'approved', true),
  
  -- Fair Trade Coffee Co-op members
  (community2_id, sarah_id, 'member', 1, 'approved', true),
  (community2_id, maya_id, 'member', 1, 'approved', true),
  (community2_id, jamie_id, 'member', 1, 'approved', true),
  
  -- Clean Water Action Group members
  (community3_id, alex_id, 'member', 1, 'approved', true),
  (community3_id, david_id, 'member', 1, 'approved', true),
  (community3_id, casey_id, 'moderator', 3, 'approved', true),
  (community3_id, jordan_id, 'member', 1, 'approved', true),
  (community3_id, jamie_id, 'member', 1, 'approved', true),
  
  -- Zero Waste Neighborhood members (invite only, smaller group)
  (community4_id, sarah_id, 'member', 1, 'approved', true),
  (community4_id, jamie_id, 'member', 1, 'approved', true),
  
  -- Safe Streets Coalition members
  (community5_id, marcus_id, 'member', 1, 'approved', true),
  (community5_id, alex_id, 'member', 1, 'approved', true),
  (community5_id, david_id, 'member', 1, 'approved', true),
  (community5_id, casey_id, 'member', 1, 'approved', true),
  
  -- Eco Business Network members (professional network)
  (community6_id, david_id, 'member', 1, 'approved', true),
  (community6_id, sarah_id, 'member', 1, 'approved', true),
  (community6_id, maya_id, 'member', 1, 'approved', true),
  
  -- Community Garden Collective members
  (community7_id, sarah_id, 'member', 1, 'approved', true),
  (community7_id, marcus_id, 'member', 1, 'approved', true),
  (community7_id, jordan_id, 'member', 1, 'approved', true);

END $$;
