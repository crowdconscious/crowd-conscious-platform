-- Add missing tables for full community platform functionality
-- Community Questionnaires for membership applications
-- Action Validation System for stakeholder voting
-- Platform Admin Management

-- =============================================
-- COMMUNITY QUESTIONNAIRES
-- =============================================
CREATE TABLE IF NOT EXISTS public.community_questionnaires (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE UNIQUE,
  questions JSONB NOT NULL DEFAULT '[]', -- Array of {id, question, type, weight, options?}
  passing_score INTEGER DEFAULT 70, -- Percentage needed to pass
  max_attempts INTEGER DEFAULT 3,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_questionnaires_community ON public.community_questionnaires(community_id);

-- =============================================
-- COMMUNITY APPLICATIONS
-- =============================================
CREATE TABLE IF NOT EXISTS public.community_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE,
  applicant_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  questionnaire_responses JSONB NOT NULL DEFAULT '{}', -- {question_id: answer}
  calculated_score INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending', -- pending, approved, rejected
  reviewed_by_user_id UUID REFERENCES public.users(id),
  review_comment TEXT,
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ,
  
  UNIQUE(community_id, applicant_user_id)
);

CREATE INDEX idx_applications_community ON public.community_applications(community_id);
CREATE INDEX idx_applications_applicant ON public.community_applications(applicant_user_id);
CREATE INDEX idx_applications_status ON public.community_applications(status);

-- =============================================
-- ACTION VALIDATIONS (STAKEHOLDER VOTING)
-- =============================================
CREATE TABLE IF NOT EXISTS public.action_validations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_id UUID REFERENCES public.actions(id) ON DELETE CASCADE,
  validator_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE,
  validation_vote BOOLEAN NOT NULL, -- true = approve, false = reject
  validation_comment TEXT,
  validator_voting_power INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(action_id, validator_user_id)
);

CREATE INDEX idx_action_validations_action ON public.action_validations(action_id);
CREATE INDEX idx_action_validations_validator ON public.action_validations(validator_user_id);
CREATE INDEX idx_action_validations_community ON public.action_validations(community_id);

-- =============================================
-- PLATFORM ADMINS
-- =============================================
CREATE TABLE IF NOT EXISTS public.platform_admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
  permissions TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[], -- manage_communities, manage_users, manage_brands, view_analytics, etc.
  is_super_admin BOOLEAN DEFAULT false,
  added_by_user_id UUID REFERENCES public.users(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_platform_admins_user ON public.platform_admins(user_id);
CREATE INDEX idx_platform_admins_active ON public.platform_admins(is_active) WHERE is_active = true;

-- =============================================
-- ADD MISSING COLUMNS TO EXISTING TABLES
-- =============================================

-- Add validation fields to actions table
ALTER TABLE public.actions 
ADD COLUMN IF NOT EXISTS required_validations INTEGER DEFAULT 3,
ADD COLUMN IF NOT EXISTS current_validations INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS validation_deadline TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'proposed'; -- proposed, validated, active, completed, rejected

-- Add urgency and status to community_needs
ALTER TABLE public.community_needs 
ADD COLUMN IF NOT EXISTS urgency_level TEXT DEFAULT 'medium', -- low, medium, high, critical
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'proposed', -- proposed, validated, active, funded, completed
ADD COLUMN IF NOT EXISTS funding_percentage INTEGER DEFAULT 0;

-- =============================================
-- TRIGGERS FOR NEW TABLES
-- =============================================

-- Updated timestamp triggers
CREATE TRIGGER update_questionnaires_updated_at 
  BEFORE UPDATE ON public.community_questionnaires 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_admins_updated_at 
  BEFORE UPDATE ON public.platform_admins 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Calculate application score automatically
CREATE OR REPLACE FUNCTION calculate_application_score()
RETURNS TRIGGER AS $$
DECLARE
  questionnaire_record RECORD;
  question JSONB;
  response_value TEXT;
  question_weight INTEGER;
  total_weight INTEGER := 0;
  earned_points INTEGER := 0;
BEGIN
  -- Get the questionnaire for this community
  SELECT * INTO questionnaire_record 
  FROM public.community_questionnaires 
  WHERE community_id = NEW.community_id AND is_active = true;
  
  IF questionnaire_record IS NULL THEN
    NEW.calculated_score = 100; -- Default pass if no questionnaire
    RETURN NEW;
  END IF;
  
  -- Calculate score based on responses
  FOR question IN SELECT * FROM jsonb_array_elements(questionnaire_record.questions)
  LOOP
    question_weight = COALESCE((question->>'weight')::INTEGER, 1);
    total_weight = total_weight + question_weight;
    
    response_value = NEW.questionnaire_responses->>('q_' || (question->>'id'));
    
    -- Simple scoring: if response matches expected or is not empty, give full points
    IF response_value IS NOT NULL AND response_value != '' THEN
      earned_points = earned_points + question_weight;
    END IF;
  END LOOP;
  
  -- Calculate percentage
  IF total_weight > 0 THEN
    NEW.calculated_score = ROUND((earned_points::DECIMAL / total_weight::DECIMAL) * 100);
  ELSE
    NEW.calculated_score = 100;
  END IF;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER calculate_application_score_trigger
  BEFORE INSERT OR UPDATE ON public.community_applications
  FOR EACH ROW EXECUTE FUNCTION calculate_application_score();

-- Update action validation count
CREATE OR REPLACE FUNCTION update_action_validation_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.actions 
    SET current_validations = (
      SELECT COUNT(*) 
      FROM public.action_validations 
      WHERE action_id = NEW.action_id AND validation_vote = true
    )
    WHERE id = NEW.action_id;
  ELSIF TG_OP = 'UPDATE' THEN
    UPDATE public.actions 
    SET current_validations = (
      SELECT COUNT(*) 
      FROM public.action_validations 
      WHERE action_id = NEW.action_id AND validation_vote = true
    )
    WHERE id = NEW.action_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.actions 
    SET current_validations = (
      SELECT COUNT(*) 
      FROM public.action_validations 
      WHERE action_id = OLD.action_id AND validation_vote = true
    )
    WHERE id = OLD.action_id;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

CREATE TRIGGER update_action_validation_count_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.action_validations
  FOR EACH ROW EXECUTE FUNCTION update_action_validation_count();

-- Update community_needs funding percentage
CREATE OR REPLACE FUNCTION update_funding_percentage()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.community_needs 
  SET funding_percentage = CASE 
    WHEN required_amount > 0 THEN ROUND((total_raised / required_amount) * 100)
    ELSE 0 
  END
  WHERE id = NEW.community_need_id;
  
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_funding_percentage_trigger
  AFTER INSERT OR UPDATE ON public.brand_sponsorships
  FOR EACH ROW EXECUTE FUNCTION update_funding_percentage();

-- =============================================
-- HELPER FUNCTIONS FOR PLATFORM MANAGEMENT
-- =============================================

-- Check if user is platform admin
CREATE OR REPLACE FUNCTION is_platform_admin(user_uuid UUID)
RETURNS BOOLEAN AS $$
DECLARE
  admin_exists BOOLEAN := false;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM public.platform_admins 
    WHERE user_id = user_uuid AND is_active = true
  ) INTO admin_exists;
  
  RETURN admin_exists;
END;
$$ language 'plpgsql';

-- Check if user has specific permission
CREATE OR REPLACE FUNCTION has_admin_permission(user_uuid UUID, permission TEXT)
RETURNS BOOLEAN AS $$
DECLARE
  has_permission BOOLEAN := false;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM public.platform_admins 
    WHERE user_id = user_uuid 
    AND is_active = true 
    AND (is_super_admin = true OR permission = ANY(permissions))
  ) INTO has_permission;
  
  RETURN has_permission;
END;
$$ language 'plpgsql';

-- Get community stakeholder role
CREATE OR REPLACE FUNCTION get_user_role_in_community(user_uuid UUID, community_uuid UUID)
RETURNS TEXT AS $$
DECLARE
  user_role TEXT := NULL;
BEGIN
  SELECT role INTO user_role
  FROM public.community_stakeholders 
  WHERE user_id = user_uuid 
  AND community_id = community_uuid 
  AND is_active = true;
  
  RETURN user_role;
END;
$$ language 'plpgsql';

-- =============================================
-- COMMENTS FOR DOCUMENTATION
-- =============================================
COMMENT ON TABLE public.community_questionnaires IS 'Questionnaires for community membership applications';
COMMENT ON TABLE public.community_applications IS 'User applications to join communities with questionnaire responses';
COMMENT ON TABLE public.action_validations IS 'Stakeholder voting on proposed community actions';
COMMENT ON TABLE public.platform_admins IS 'Platform administrators with role-based permissions';


