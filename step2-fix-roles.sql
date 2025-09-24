-- STEP 2: Fix founder roles for community creators
-- Run this after step1-add-columns.sql

-- Update existing stakeholders to founder role if they are community creators
UPDATE community_stakeholders 
SET role = 'founder', voting_power = 10
WHERE user_id IN (
  SELECT c.creator_id 
  FROM communities c 
  WHERE c.id = community_stakeholders.community_id
);

-- Add missing founder entries for creators without stakeholder records
INSERT INTO community_stakeholders (community_id, user_id, role, voting_power, is_active)
SELECT 
  c.id,
  c.creator_id,
  'founder',
  10,
  true
FROM communities c
WHERE c.creator_id IS NOT NULL
AND NOT EXISTS (
  SELECT 1 FROM community_stakeholders cs 
  WHERE cs.community_id = c.id 
  AND cs.user_id = c.creator_id
);

-- Verify your founder status
SELECT 
  c.name as community_name,
  cs.role,
  cs.voting_power,
  'You are the founder' as status
FROM communities c
JOIN community_stakeholders cs ON c.id = cs.community_id
WHERE cs.role = 'founder' 
AND cs.is_active = true
ORDER BY c.created_at DESC;
