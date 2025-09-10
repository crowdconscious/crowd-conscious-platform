-- Insert test communities if they don't exist
INSERT INTO public.communities (name, description, creator_id, core_values, member_count, is_active)
SELECT 
  'Local Environmental Initiative',
  'Working together to create a more sustainable local environment through community action and education.',
  (SELECT id FROM auth.users WHERE email = 'francisco@crowdconscious.app' LIMIT 1),
  ARRAY['clean_air', 'zero_waste', 'safe_cities'],
  1,
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.communities WHERE name = 'Local Environmental Initiative'
);

INSERT INTO public.communities (name, description, creator_id, core_values, member_count, is_active)
SELECT 
  'Youth Development Program',
  'Empowering local youth through mentorship, education, and community engagement opportunities.',
  (SELECT id FROM auth.users WHERE email = 'francisco@crowdconscious.app' LIMIT 1),
  ARRAY['safe_cities', 'fair_trade', 'clean_water'],
  1,
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.communities WHERE name = 'Youth Development Program'
);