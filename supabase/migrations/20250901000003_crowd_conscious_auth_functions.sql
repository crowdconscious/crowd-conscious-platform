-- Crowd Conscious Authentication Functions
-- This migration creates functions to handle user signup and profile creation

-- =============================================
-- AUTOMATIC USER PROFILE CREATION
-- =============================================

-- Function to create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (
        auth_user_id,
        email,
        user_type,
        first_name,
        last_name,
        company_name,
        email_verified
    ) VALUES (
        NEW.id,
        NEW.email,
        COALESCE((NEW.raw_user_meta_data->>'user_type')::user_type, 'individual'),
        NEW.raw_user_meta_data->>'first_name',
        NEW.raw_user_meta_data->>'last_name',
        NEW.raw_user_meta_data->>'company_name',
        NEW.email_confirmed_at IS NOT NULL
    );
    
    -- Log user signup for analytics
    INSERT INTO public.platform_analytics (
        metric_type,
        metric_value,
        metric_data,
        related_entity_type,
        related_entity_id
    ) VALUES (
        'user_signup',
        1,
        jsonb_build_object(
            'user_type', COALESCE(NEW.raw_user_meta_data->>'user_type', 'individual'),
            'signup_method', 'email',
            'email_domain', split_part(NEW.email, '@', 2)
        ),
        'user',
        NEW.id
    );
    
    RETURN NEW;
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- Trigger to call function on new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- USER PROFILE UPDATE FUNCTION
-- =============================================

-- Function to sync auth.users changes with public.users
CREATE OR REPLACE FUNCTION public.handle_user_update()
RETURNS TRIGGER AS $$
BEGIN
    -- Update email if changed
    IF OLD.email IS DISTINCT FROM NEW.email THEN
        UPDATE public.users 
        SET email = NEW.email, updated_at = NOW()
        WHERE auth_user_id = NEW.id;
    END IF;
    
    -- Update email verification status
    IF OLD.email_confirmed_at IS DISTINCT FROM NEW.email_confirmed_at THEN
        UPDATE public.users 
        SET email_verified = (NEW.email_confirmed_at IS NOT NULL), updated_at = NOW()
        WHERE auth_user_id = NEW.id;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- Trigger for user updates
DROP TRIGGER IF EXISTS on_auth_user_updated ON auth.users;
CREATE TRIGGER on_auth_user_updated
    AFTER UPDATE ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_user_update();

-- =============================================
-- COMMUNITY CREATION HELPER FUNCTION
-- =============================================

-- Function to create a community and automatically add creator as admin
CREATE OR REPLACE FUNCTION public.create_community(
    p_name TEXT,
    p_description TEXT,
    p_core_values core_value[],
    p_membership_type membership_type DEFAULT 'open',
    p_location_address TEXT DEFAULT NULL,
    p_max_members INTEGER DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
    v_user_id UUID;
    v_community_id UUID;
BEGIN
    -- Get the user ID from auth
    SELECT id INTO v_user_id 
    FROM public.users 
    WHERE auth_user_id = auth.uid();
    
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'User not found or not authenticated';
    END IF;
    
    -- Validate core values (must have at least 3)
    IF array_length(p_core_values, 1) < 3 THEN
        RAISE EXCEPTION 'Community must have at least 3 core values';
    END IF;
    
    -- Create the community
    INSERT INTO public.communities (
        name,
        description,
        creator_id,
        core_values,
        membership_type,
        location_address,
        max_members
    ) VALUES (
        p_name,
        p_description,
        v_user_id,
        p_core_values,
        p_membership_type,
        p_location_address,
        p_max_members
    ) RETURNING id INTO v_community_id;
    
    -- Add creator as admin stakeholder
    INSERT INTO public.community_stakeholders (
        community_id,
        user_id,
        role,
        voting_power,
        application_status
    ) VALUES (
        v_community_id,
        v_user_id,
        'admin',
        5, -- Higher voting power for admins
        'approved'
    );
    
    -- Log community creation
    INSERT INTO public.platform_analytics (
        metric_type,
        metric_value,
        metric_data,
        related_entity_type,
        related_entity_id
    ) VALUES (
        'community_created',
        1,
        jsonb_build_object(
            'core_values', p_core_values,
            'membership_type', p_membership_type,
            'creator_user_type', (SELECT user_type FROM public.users WHERE id = v_user_id)
        ),
        'community',
        v_community_id
    );
    
    RETURN v_community_id;
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- =============================================
-- SPONSORSHIP PROCESSING FUNCTIONS
-- =============================================

-- Function to process completed sponsorship and create certification
CREATE OR REPLACE FUNCTION public.process_completed_sponsorship(p_sponsorship_id UUID)
RETURNS VOID AS $$
DECLARE
    v_sponsorship RECORD;
    v_brand_record RECORD;
    v_existing_cert_id UUID;
BEGIN
    -- Get sponsorship details
    SELECT bs.*, cn.core_values_alignment, u.company_name, u.first_name, u.last_name
    INTO v_sponsorship
    FROM public.brand_sponsorships bs
    JOIN public.community_needs cn ON bs.community_need_id = cn.id
    JOIN public.users u ON bs.brand_user_id = u.id
    WHERE bs.id = p_sponsorship_id;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Sponsorship not found';
    END IF;
    
    -- Check if brand already has a certification
    SELECT id INTO v_existing_cert_id
    FROM public.brand_certifications
    WHERE brand_user_id = v_sponsorship.brand_user_id
    AND certification_status IN ('approved', 'pending');
    
    IF v_existing_cert_id IS NULL THEN
        -- Create new certification
        INSERT INTO public.brand_certifications (
            brand_user_id,
            certification_name,
            core_values_certified,
            total_sponsorship_amount,
            total_communities_supported,
            certification_status,
            certification_score
        ) VALUES (
            v_sponsorship.brand_user_id,
            COALESCE(v_sponsorship.company_name, v_sponsorship.first_name || ' ' || v_sponsorship.last_name) || ' Conscious Certification',
            v_sponsorship.core_values_alignment,
            v_sponsorship.sponsored_amount,
            1,
            'pending', -- Will be approved after review
            calculate_brand_score(v_sponsorship.brand_user_id)
        );
    ELSE
        -- Update existing certification
        UPDATE public.brand_certifications
        SET 
            core_values_certified = array(
                SELECT DISTINCT unnest(
                    core_values_certified || v_sponsorship.core_values_alignment
                )
            ),
            total_sponsorship_amount = total_sponsorship_amount + v_sponsorship.sponsored_amount,
            total_communities_supported = total_communities_supported + 1,
            certification_score = calculate_brand_score(v_sponsorship.brand_user_id),
            updated_at = NOW()
        WHERE id = v_existing_cert_id;
    END IF;
    
    -- Update community need as partially/fully funded
    UPDATE public.community_needs
    SET 
        total_raised = total_raised + v_sponsorship.sponsored_amount,
        is_fulfilled = (total_raised + v_sponsorship.sponsored_amount >= required_amount),
        updated_at = NOW()
    WHERE id = v_sponsorship.community_need_id;
    
    -- Log platform commission
    INSERT INTO public.platform_analytics (
        metric_type,
        metric_value,
        metric_data,
        related_entity_type,
        related_entity_id
    ) VALUES (
        'commission_earned',
        v_sponsorship.platform_commission,
        jsonb_build_object(
            'sponsorship_amount', v_sponsorship.sponsored_amount,
            'commission_rate', 0.15,
            'brand_id', v_sponsorship.brand_user_id,
            'community_need_id', v_sponsorship.community_need_id
        ),
        'sponsorship',
        p_sponsorship_id
    );
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- =============================================
-- VALIDATION PROCESSING FUNCTION
-- =============================================

-- Function to process sponsorship validation votes
CREATE OR REPLACE FUNCTION public.process_sponsorship_validation(p_sponsorship_id UUID)
RETURNS VOID AS $$
DECLARE
    v_total_votes INTEGER;
    v_positive_votes INTEGER;
    v_required_votes INTEGER;
    v_vote_percentage DECIMAL;
BEGIN
    -- Get current vote counts
    SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN validation_vote = true THEN 1 ELSE 0 END) as positive
    INTO v_total_votes, v_positive_votes
    FROM public.sponsorship_validations
    WHERE sponsorship_id = p_sponsorship_id;
    
    -- Get required votes from sponsorship
    SELECT community_validation_required INTO v_required_votes
    FROM public.brand_sponsorships
    WHERE id = p_sponsorship_id;
    
    -- Check if we have enough votes
    IF v_total_votes >= v_required_votes THEN
        v_vote_percentage := v_positive_votes::DECIMAL / v_total_votes::DECIMAL;
        
        -- Require 67% approval rate
        IF v_vote_percentage >= 0.67 THEN
            -- Approve sponsorship
            UPDATE public.brand_sponsorships
            SET 
                sponsorship_status = 'approved',
                completion_date = NOW(),
                updated_at = NOW()
            WHERE id = p_sponsorship_id;
            
            -- Process the completed sponsorship
            PERFORM public.process_completed_sponsorship(p_sponsorship_id);
        ELSE
            -- Reject sponsorship
            UPDATE public.brand_sponsorships
            SET 
                sponsorship_status = 'rejected',
                updated_at = NOW()
            WHERE id = p_sponsorship_id;
        END IF;
    END IF;
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- Trigger to process validation when votes are added
CREATE OR REPLACE FUNCTION public.handle_validation_vote()
RETURNS TRIGGER AS $$
BEGIN
    -- Process validation for the sponsorship
    PERFORM public.process_sponsorship_validation(NEW.sponsorship_id);
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS on_validation_vote ON public.sponsorship_validations;
CREATE TRIGGER on_validation_vote
    AFTER INSERT ON public.sponsorship_validations
    FOR EACH ROW EXECUTE FUNCTION public.handle_validation_vote();

-- =============================================
-- UTILITY FUNCTIONS
-- =============================================

-- Function to get community stats
CREATE OR REPLACE FUNCTION public.get_community_stats(p_community_id UUID)
RETURNS TABLE (
    total_members INTEGER,
    total_actions INTEGER,
    total_needs INTEGER,
    total_funding_raised DECIMAL,
    core_values core_value[]
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        c.member_count,
        (SELECT COUNT(*)::INTEGER FROM public.actions WHERE community_id = p_community_id AND is_active = true),
        (SELECT COUNT(*)::INTEGER FROM public.community_needs WHERE community_id = p_community_id AND is_active = true),
        (SELECT COALESCE(SUM(total_raised), 0) FROM public.community_needs WHERE community_id = p_community_id),
        c.core_values
    FROM public.communities c
    WHERE c.id = p_community_id;
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- Function to get user dashboard data
CREATE OR REPLACE FUNCTION public.get_user_dashboard_data(p_user_auth_id UUID)
RETURNS TABLE (
    user_info JSONB,
    communities_count INTEGER,
    actions_participated INTEGER,
    total_impact_score DECIMAL
) AS $$
DECLARE
    v_user_id UUID;
BEGIN
    -- Get user ID
    SELECT id INTO v_user_id FROM public.users WHERE auth_user_id = p_user_auth_id;
    
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'User not found';
    END IF;
    
    RETURN QUERY
    SELECT 
        to_jsonb(u.*) as user_info,
        (SELECT COUNT(*)::INTEGER FROM public.community_stakeholders WHERE user_id = v_user_id AND is_active = true),
        (SELECT COUNT(*)::INTEGER FROM public.action_participants WHERE user_id = v_user_id),
        COALESCE((
            SELECT SUM(voting_power) 
            FROM public.community_stakeholders 
            WHERE user_id = v_user_id AND is_active = true
        ), 0)::DECIMAL
    FROM public.users u
    WHERE u.id = v_user_id;
END;
$$ language 'plpgsql' SECURITY DEFINER;

COMMENT ON FUNCTION public.handle_new_user() IS 'Automatically creates user profile when new user signs up';
COMMENT ON FUNCTION public.create_community(TEXT, TEXT, core_value[], membership_type, TEXT, INTEGER) IS 'Creates a new community and adds creator as admin';
COMMENT ON FUNCTION public.process_completed_sponsorship(UUID) IS 'Processes completed sponsorship and updates certifications';
COMMENT ON FUNCTION public.process_sponsorship_validation(UUID) IS 'Processes validation votes and approves/rejects sponsorships';
