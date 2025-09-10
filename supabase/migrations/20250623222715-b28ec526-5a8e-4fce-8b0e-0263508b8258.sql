
-- Add external_link fields to existing content tables
ALTER TABLE community_posts ADD COLUMN external_link TEXT;
ALTER TABLE community_polls ADD COLUMN external_link TEXT;
ALTER TABLE community_events ADD COLUMN external_link TEXT;
ALTER TABLE community_challenges ADD COLUMN external_link TEXT;

-- Add comments to describe the new fields
COMMENT ON COLUMN community_posts.external_link IS 'Optional external URL that can be embedded in the post (Pro/Premium feature)';
COMMENT ON COLUMN community_polls.external_link IS 'Optional external URL that can be embedded in the poll description (Pro/Premium feature)';
COMMENT ON COLUMN community_events.external_link IS 'Optional external URL for external event registration or details (Pro/Premium feature)';
COMMENT ON COLUMN community_challenges.external_link IS 'Optional external URL for challenge details or submission (Pro/Premium feature)';
