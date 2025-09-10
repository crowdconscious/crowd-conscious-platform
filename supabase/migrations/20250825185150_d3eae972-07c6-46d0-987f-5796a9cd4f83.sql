-- Create enum for proposal types (if not exists)
DO $$ BEGIN
    CREATE TYPE community_proposal_type AS ENUM ('brand_validation', 'guideline_change', 'member_application', 'reward_distribution');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create enum for vote values (if not exists)
DO $$ BEGIN
    CREATE TYPE vote_value AS ENUM ('approve', 'reject', 'abstain');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Update community_members table to include new role system (only add columns that don't exist)
DO $$ BEGIN
    ALTER TABLE community_members ADD COLUMN voting_power INTEGER DEFAULT 1;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE community_members ADD COLUMN role_updated_at TIMESTAMP WITH TIME ZONE DEFAULT now();
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE community_members ADD COLUMN activity_score INTEGER DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

DO $$ BEGIN
    ALTER TABLE community_members ADD COLUMN contributions_count INTEGER DEFAULT 0;
EXCEPTION
    WHEN duplicate_column THEN null;
END $$;

-- Create community proposals table
CREATE TABLE IF NOT EXISTS community_proposals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID NOT NULL REFERENCES certifications(id) ON DELETE CASCADE,
    proposer_id UUID NOT NULL,
    proposal_type community_proposal_type NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    metadata JSONB DEFAULT '{}',
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'passed', 'rejected', 'expired')),
    required_approval_percentage INTEGER DEFAULT 60,
    voting_ends_at TIMESTAMP WITH TIME ZONE NOT NULL,
    total_votes_cast INTEGER DEFAULT 0,
    approve_votes INTEGER DEFAULT 0,
    reject_votes INTEGER DEFAULT 0,
    abstain_votes INTEGER DEFAULT 0,
    total_voting_power INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create community votes table
CREATE TABLE IF NOT EXISTS community_votes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    proposal_id UUID NOT NULL REFERENCES community_proposals(id) ON DELETE CASCADE,
    voter_id UUID NOT NULL,
    vote_value vote_value NOT NULL,
    voting_power_used INTEGER NOT NULL,
    rationale TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(proposal_id, voter_id)
);

-- Create brand validation requests table
CREATE TABLE IF NOT EXISTS brand_validation_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID NOT NULL REFERENCES certifications(id) ON DELETE CASCADE,
    business_id UUID NOT NULL,
    requester_id UUID NOT NULL,
    brand_name TEXT NOT NULL,
    brand_description TEXT,
    website_url TEXT,
    validation_criteria JSONB DEFAULT '{}',
    supporting_documents JSONB DEFAULT '[]',
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'voting', 'approved', 'rejected')),
    proposal_id UUID REFERENCES community_proposals(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create member role progression table
CREATE TABLE IF NOT EXISTS member_role_progression (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    community_id UUID NOT NULL REFERENCES certifications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    previous_role community_member_role,
    new_role community_member_role NOT NULL,
    promotion_reason TEXT,
    activity_score_at_promotion INTEGER,
    contributions_at_promotion INTEGER,
    promoted_by UUID,
    promoted_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE community_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE brand_validation_requests ENABLE ROW LEVEL SECURITY; 
ALTER TABLE member_role_progression ENABLE ROW LEVEL SECURITY;

-- RLS Policies for community_proposals
DROP POLICY IF EXISTS "Community members can view proposals in their communities" ON community_proposals;
CREATE POLICY "Community members can view proposals in their communities"
ON community_proposals FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM community_members cm
        WHERE cm.community_id = community_proposals.community_id
        AND cm.user_id = auth.uid()
        AND cm.is_active = true
    )
);

DROP POLICY IF EXISTS "Active members can create proposals" ON community_proposals;
CREATE POLICY "Active members can create proposals"
ON community_proposals FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM community_members cm
        WHERE cm.community_id = community_proposals.community_id
        AND cm.user_id = auth.uid()
        AND cm.is_active = true
        AND cm.member_role IN ('active_member', 'core_member', 'founder')
    ) AND proposer_id = auth.uid()
);

-- RLS Policies for community_votes
DROP POLICY IF EXISTS "Members can view votes on proposals in their communities" ON community_votes;
CREATE POLICY "Members can view votes on proposals in their communities"
ON community_votes FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM community_proposals cp
        JOIN community_members cm ON cp.community_id = cm.community_id
        WHERE cp.id = community_votes.proposal_id
        AND cm.user_id = auth.uid()
        AND cm.is_active = true
    )
);

DROP POLICY IF EXISTS "Members can cast votes" ON community_votes;
CREATE POLICY "Members can cast votes"
ON community_votes FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM community_proposals cp
        JOIN community_members cm ON cp.community_id = cm.community_id
        WHERE cp.id = community_votes.proposal_id
        AND cm.user_id = auth.uid()
        AND cm.is_active = true
    ) AND voter_id = auth.uid()
);

-- RLS Policies for brand_validation_requests
DROP POLICY IF EXISTS "Community members can view brand validation requests" ON brand_validation_requests;
CREATE POLICY "Community members can view brand validation requests"
ON brand_validation_requests FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM community_members cm
        WHERE cm.community_id = brand_validation_requests.community_id
        AND cm.user_id = auth.uid()
        AND cm.is_active = true
    )
);

DROP POLICY IF EXISTS "Authenticated users can create brand validation requests" ON brand_validation_requests;
CREATE POLICY "Authenticated users can create brand validation requests"
ON brand_validation_requests FOR INSERT
WITH CHECK (requester_id = auth.uid());

-- RLS Policies for member_role_progression
DROP POLICY IF EXISTS "Members can view role progression in their communities" ON member_role_progression;
CREATE POLICY "Members can view role progression in their communities"
ON member_role_progression FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM community_members cm
        WHERE cm.community_id = member_role_progression.community_id
        AND cm.user_id = auth.uid()
        AND cm.is_active = true
    )
);

-- Functions for voting power calculation
CREATE OR REPLACE FUNCTION calculate_voting_power(p_member_role community_member_role, p_activity_score INTEGER)
RETURNS INTEGER
LANGUAGE plpgsql
STABLE
AS $$
BEGIN
    RETURN CASE p_member_role
        WHEN 'new_member' THEN LEAST(1 + (p_activity_score / 100), 2)
        WHEN 'active_member' THEN LEAST(2 + (p_activity_score / 50), 5)
        WHEN 'core_member' THEN LEAST(5 + (p_activity_score / 25), 10)
        WHEN 'founder' THEN LEAST(10 + (p_activity_score / 10), 20)
        WHEN 'brand_partner' THEN 3
        ELSE 1
    END;
END;
$$;

-- Function to update member voting power
CREATE OR REPLACE FUNCTION update_member_voting_power()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.voting_power := calculate_voting_power(NEW.member_role, NEW.activity_score);
    RETURN NEW;
END;
$$;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS update_voting_power_trigger ON community_members;
CREATE TRIGGER update_voting_power_trigger
    BEFORE UPDATE ON community_members
    FOR EACH ROW
    WHEN (OLD.member_role IS DISTINCT FROM NEW.member_role OR OLD.activity_score IS DISTINCT FROM NEW.activity_score)
    EXECUTE FUNCTION update_member_voting_power();

-- Function to update proposal vote counts
CREATE OR REPLACE FUNCTION update_proposal_vote_counts()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE community_proposals SET
            total_votes_cast = total_votes_cast + 1,
            approve_votes = CASE WHEN NEW.vote_value = 'approve' THEN approve_votes + 1 ELSE approve_votes END,
            reject_votes = CASE WHEN NEW.vote_value = 'reject' THEN reject_votes + 1 ELSE reject_votes END,
            abstain_votes = CASE WHEN NEW.vote_value = 'abstain' THEN abstain_votes + 1 ELSE abstain_votes END,
            total_voting_power = total_voting_power + NEW.voting_power_used,
            updated_at = now()
        WHERE id = NEW.proposal_id;
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        -- Remove old vote counts
        UPDATE community_proposals SET
            approve_votes = CASE WHEN OLD.vote_value = 'approve' THEN approve_votes - 1 ELSE approve_votes END,
            reject_votes = CASE WHEN OLD.vote_value = 'reject' THEN reject_votes - 1 ELSE reject_votes END,
            abstain_votes = CASE WHEN OLD.vote_value = 'abstain' THEN abstain_votes - 1 ELSE abstain_votes END,
            total_voting_power = total_voting_power - OLD.voting_power_used
        WHERE id = OLD.proposal_id;
        
        -- Add new vote counts
        UPDATE community_proposals SET
            approve_votes = CASE WHEN NEW.vote_value = 'approve' THEN approve_votes + 1 ELSE approve_votes END,
            reject_votes = CASE WHEN NEW.vote_value = 'reject' THEN reject_votes + 1 ELSE reject_votes END,
            abstain_votes = CASE WHEN NEW.vote_value = 'abstain' THEN abstain_votes + 1 ELSE abstain_votes END,
            total_voting_power = total_voting_power + NEW.voting_power_used,
            updated_at = now()
        WHERE id = NEW.proposal_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE community_proposals SET
            total_votes_cast = total_votes_cast - 1,
            approve_votes = CASE WHEN OLD.vote_value = 'approve' THEN approve_votes - 1 ELSE approve_votes END,
            reject_votes = CASE WHEN OLD.vote_value = 'reject' THEN reject_votes - 1 ELSE reject_votes END,
            abstain_votes = CASE WHEN OLD.vote_value = 'abstain' THEN abstain_votes - 1 ELSE abstain_votes END,
            total_voting_power = total_voting_power - OLD.voting_power_used,
            updated_at = now()
        WHERE id = OLD.proposal_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS update_proposal_vote_counts_trigger ON community_votes;
CREATE TRIGGER update_proposal_vote_counts_trigger
    AFTER INSERT OR UPDATE OR DELETE ON community_votes
    FOR EACH ROW
    EXECUTE FUNCTION update_proposal_vote_counts();