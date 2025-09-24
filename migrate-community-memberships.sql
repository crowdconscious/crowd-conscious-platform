-- Migration script to move data from community_members to community_stakeholders
-- This fixes the table mismatch issue

-- Insert existing community_members into community_stakeholders
-- Only insert records that don't already exist to avoid duplicates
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

-- Update community creator roles to 'founder' if they exist as 'member'
UPDATE community_stakeholders 
SET role = 'founder', voting_power = 10
WHERE user_id IN (
  SELECT creator_id 
  FROM communities 
  WHERE communities.id = community_stakeholders.community_id
)
AND role = 'member';

-- Optional: Show the results
SELECT 
  c.name as community_name,
  cs.role,
  cs.voting_power,
  cs.is_active,
  cs.joined_at
FROM community_stakeholders cs
JOIN communities c ON c.id = cs.community_id
ORDER BY c.name, cs.joined_at;
