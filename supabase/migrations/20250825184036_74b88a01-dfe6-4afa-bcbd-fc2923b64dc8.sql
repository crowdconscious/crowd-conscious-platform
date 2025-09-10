-- Create enum for community access types
CREATE TYPE public.community_access_type AS ENUM ('open', 'application_required', 'invite_only', 'closed');

-- Create enum for application status
CREATE TYPE public.application_status AS ENUM ('pending', 'approved', 'rejected', 'withdrawn');

-- Create enum for member role
CREATE TYPE public.community_member_role AS ENUM ('member', 'moderator', 'admin', 'founder');

-- Add access_type to certifications table
ALTER TABLE public.certifications 
ADD COLUMN access_type public.community_access_type NOT NULL DEFAULT 'application_required',
ADD COLUMN community_guidelines TEXT,
ADD COLUMN location_required BOOLEAN DEFAULT false,
ADD COLUMN auto_approve_members BOOLEAN DEFAULT false;

-- Create community_members table
CREATE TABLE public.community_members (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES public.certifications(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    role public.community_member_role NOT NULL DEFAULT 'member',
    joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    voting_power INTEGER NOT NULL DEFAULT 1,
    reputation_score INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(community_id, user_id)
);

-- Create community_membership_applications table
CREATE TABLE public.community_membership_applications (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES public.certifications(id) ON DELETE CASCADE,
    applicant_id UUID NOT NULL,
    status public.application_status NOT NULL DEFAULT 'pending',
    motivation TEXT NOT NULL,
    skills_experience TEXT,
    location TEXT,
    commitment_level TEXT,
    guidelines_accepted BOOLEAN NOT NULL DEFAULT false,
    application_data JSONB DEFAULT '{}',
    reviewed_by UUID,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    review_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(community_id, applicant_id, status) -- Allow reapplication after rejection
);

-- Enable RLS
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_membership_applications ENABLE ROW LEVEL SECURITY;

-- Community members policies
CREATE POLICY "Anyone can view community members"
ON public.community_members
FOR SELECT
USING (true);

CREATE POLICY "Users can manage their own membership"
ON public.community_members
FOR DELETE
USING (auth.uid() = user_id);

CREATE POLICY "Community moderators can manage members"
ON public.community_members
FOR ALL
USING (
    auth.uid() IN (
        SELECT user_id FROM public.community_members 
        WHERE community_id = community_members.community_id 
        AND role IN ('moderator', 'admin', 'founder')
    )
    OR has_role(auth.uid(), 'admin'::user_role)
);

CREATE POLICY "System can create memberships"
ON public.community_members
FOR INSERT
WITH CHECK (true);

-- Community membership applications policies
CREATE POLICY "Users can create their own applications"
ON public.community_membership_applications
FOR INSERT
WITH CHECK (auth.uid() = applicant_id);

CREATE POLICY "Users can view their own applications"
ON public.community_membership_applications
FOR SELECT
USING (auth.uid() = applicant_id);

CREATE POLICY "Users can update their pending applications"
ON public.community_membership_applications
FOR UPDATE
USING (auth.uid() = applicant_id AND status = 'pending');

CREATE POLICY "Community moderators can manage applications"
ON public.community_membership_applications
FOR ALL
USING (
    auth.uid() IN (
        SELECT user_id FROM public.community_members 
        WHERE community_id = community_membership_applications.community_id 
        AND role IN ('moderator', 'admin', 'founder')
    )
    OR has_role(auth.uid(), 'admin'::user_role)
);

-- Create indexes for performance
CREATE INDEX idx_community_members_community_id ON public.community_members(community_id);
CREATE INDEX idx_community_members_user_id ON public.community_members(user_id);
CREATE INDEX idx_community_membership_applications_community_id ON public.community_membership_applications(community_id);
CREATE INDEX idx_community_membership_applications_applicant_id ON public.community_membership_applications(applicant_id);
CREATE INDEX idx_community_membership_applications_status ON public.community_membership_applications(status);

-- Add triggers for updated_at
CREATE TRIGGER update_community_members_updated_at
    BEFORE UPDATE ON public.community_members
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_community_membership_applications_updated_at
    BEFORE UPDATE ON public.community_membership_applications
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Function to automatically create membership after application approval
CREATE OR REPLACE FUNCTION public.handle_application_approval()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
    -- When application is approved, create membership
    IF NEW.status = 'approved' AND (OLD IS NULL OR OLD.status != 'approved') THEN
        INSERT INTO public.community_members (
            community_id, 
            user_id, 
            role,
            joined_at
        )
        VALUES (
            NEW.community_id,
            NEW.applicant_id,
            'member',
            now()
        )
        ON CONFLICT (community_id, user_id) 
        DO UPDATE SET 
            is_active = true,
            updated_at = now();
    END IF;
    
    RETURN NEW;
END;
$$;

-- Create trigger for application approval
CREATE TRIGGER trigger_application_approval
    AFTER UPDATE ON public.community_membership_applications
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_application_approval();

-- Function to check if user is community member
CREATE OR REPLACE FUNCTION public.is_community_member(p_user_id uuid, p_community_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.community_members
        WHERE user_id = p_user_id 
        AND community_id = p_community_id
        AND is_active = true
    ) OR EXISTS (
        SELECT 1 FROM public.certification_collaborators
        WHERE user_id = p_user_id
        AND certification_id = p_community_id
    );
$$;

-- Function to check if user can moderate community
CREATE OR REPLACE FUNCTION public.can_moderate_community(p_user_id uuid, p_community_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.community_members
        WHERE user_id = p_user_id 
        AND community_id = p_community_id
        AND role IN ('moderator', 'admin', 'founder')
        AND is_active = true
    ) OR EXISTS (
        SELECT 1 FROM public.certifications
        WHERE id = p_community_id
        AND created_by = p_user_id
    ) OR has_role(p_user_id, 'admin'::user_role);
$$;