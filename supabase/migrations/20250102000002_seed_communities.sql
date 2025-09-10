-- Seed data for communities to test the application
-- This creates sample communities with realistic data

-- First, let's create some sample users (these would normally be created through auth)
INSERT INTO public.users (id, auth_user_id, email, user_type, first_name, last_name, company_name, is_active)
VALUES 
  ('550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440000', 'founder@greenvalley.org', 'individual', 'Sarah', 'Johnson', NULL, true),
  ('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'admin@riverfront.org', 'individual', 'Michael', 'Chen', NULL, true),
  ('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 'lead@urbanfarm.org', 'individual', 'Emily', 'Rodriguez', NULL, true),
  ('550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440003', 'contact@cleantech.com', 'brand', 'David', 'Kim', 'CleanTech Solutions', true)
ON CONFLICT (id) DO NOTHING;

-- Insert sample communities
INSERT INTO public.communities (id, name, description, creator_id, core_values, membership_type, location_address, member_count, is_active, is_verified)
VALUES 
  (
    '43d8dd48-276a-49ae-9fd9-fa820674ddb',
    'Green Valley Community',
    'A community focused on sustainable living and environmental conservation in the heart of the city. We organize weekly clean-up events, promote local food systems, and advocate for green transportation.',
    '550e8400-e29b-41d4-a716-446655440000',
    ARRAY['clean_air', 'clean_water', 'zero_waste']::core_value[],
    'open',
    'Portland, OR',
    24,
    true,
    true
  ),
  (
    'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    'Riverfront Sustainability Collective',
    'Working to restore and protect our local waterways while building community resilience. We focus on water conservation, native habitat restoration, and sustainable neighborhood development.',
    '550e8400-e29b-41d4-a716-446655440001',
    ARRAY['clean_water', 'safe_cities', 'zero_waste']::core_value[],
    'application',
    'Austin, TX',
    18,
    true,
    true
  ),
  (
    '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
    'Urban Farm Network',
    'Building food security through urban agriculture and community gardens. We teach sustainable growing practices, organize seed swaps, and promote fair trade principles.',
    '550e8400-e29b-41d4-a716-446655440002',
    ARRAY['zero_waste', 'fair_trade', 'clean_air']::core_value[],
    'open',
    'Denver, CO',
    31,
    true,
    false
  ),
  (
    '6ba7b811-9dad-11d1-80b4-00c04fd430c8',
    'Safe Streets Initiative',
    'Making our neighborhoods safer and more walkable through community organizing and advocacy. We work with local government to improve infrastructure and reduce traffic-related pollution.',
    '550e8400-e29b-41d4-a716-446655440001',
    ARRAY['safe_cities', 'clean_air', 'fair_trade']::core_value[],
    'application',
    'Seattle, WA',
    45,
    true,
    true
  ),
  (
    '6ba7b812-9dad-11d1-80b4-00c04fd430c8',
    'Zero Waste Pioneers',
    'Leading the charge toward zero waste living through education, community events, and policy advocacy. Learn practical skills for reducing, reusing, and composting.',
    '550e8400-e29b-41d4-a716-446655440000',
    ARRAY['zero_waste', 'clean_water', 'safe_cities']::core_value[],
    'open',
    'San Francisco, CA',
    67,
    true,
    true
  )
ON CONFLICT (id) DO NOTHING;

-- Create community memberships
INSERT INTO public.community_members (community_id, user_id, role, voting_power, contributions_count)
VALUES 
  ('43d8dd48-276a-49ae-9fd9-fa820674ddb', '550e8400-e29b-41d4-a716-446655440000', 'founder', 3, 15),
  ('43d8dd48-276a-49ae-9fd9-fa820674ddb', '550e8400-e29b-41d4-a716-446655440001', 'member', 1, 5),
  ('f47ac10b-58cc-4372-a567-0e02b2c3d479', '550e8400-e29b-41d4-a716-446655440001', 'founder', 3, 22),
  ('f47ac10b-58cc-4372-a567-0e02b2c3d479', '550e8400-e29b-41d4-a716-446655440002', 'admin', 2, 8),
  ('6ba7b810-9dad-11d1-80b4-00c04fd430c8', '550e8400-e29b-41d4-a716-446655440002', 'founder', 3, 18),
  ('6ba7b811-9dad-11d1-80b4-00c04fd430c8', '550e8400-e29b-41d4-a716-446655440001', 'founder', 3, 25),
  ('6ba7b812-9dad-11d1-80b4-00c04fd430c8', '550e8400-e29b-41d4-a716-446655440000', 'founder', 3, 30)
ON CONFLICT (community_id, user_id) DO NOTHING;

-- Create some community needs for sponsorship
INSERT INTO public.community_needs (id, community_id, title, description, category, funding_goal, current_funding, status, priority, created_by, impact_metrics)
VALUES 
  (
    'need-001',
    '43d8dd48-276a-49ae-9fd9-fa820674ddb',
    'Community Garden Water System',
    'Install a rainwater collection and drip irrigation system for our community garden to reduce water usage and create a more sustainable growing environment.',
    'infrastructure',
    3500.00,
    850.00,
    'validated',
    'high',
    '550e8400-e29b-41d4-a716-446655440000',
    '{"beneficiaries": 45, "timeline": "2 months", "measurable_outcomes": ["50% reduction in water usage", "Increased food production", "Educational workshops for 30 families"]}'::jsonb
  ),
  (
    'need-002',
    'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    'River Cleanup Equipment',
    'Purchase professional equipment for monthly river cleanup events including boats, collection tools, and safety gear.',
    'environment',
    5200.00,
    1800.00,
    'validated',
    'critical',
    '550e8400-e29b-41d4-a716-446655440001',
    '{"beneficiaries": 200, "timeline": "3 months", "measurable_outcomes": ["Remove 500lbs of debris monthly", "Improve water quality by 20%", "Train 50 volunteers"]}'::jsonb
  ),
  (
    'need-003',
    '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
    'Urban Farm Tool Library',
    'Create a shared tool library for urban farmers including specialized gardening equipment, wheelbarrows, and educational materials.',
    'social',
    2800.00,
    600.00,
    'validated',
    'medium',
    '550e8400-e29b-41d4-a716-446655440002',
    '{"beneficiaries": 75, "timeline": "1 month", "measurable_outcomes": ["Serve 75 urban farmers", "Reduce individual tool costs by 80%", "Monthly skill-sharing workshops"]}'::jsonb
  )
ON CONFLICT (id) DO NOTHING;


