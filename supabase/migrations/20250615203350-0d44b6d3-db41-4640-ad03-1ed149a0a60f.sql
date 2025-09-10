
-- Add permission columns to the business_members table
ALTER TABLE public.business_members
ADD COLUMN can_create_polls BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN can_apply_for_certifications BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN can_post_as_org BOOLEAN NOT NULL DEFAULT false;
