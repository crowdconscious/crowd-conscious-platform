
-- New type for member roles
CREATE TYPE public.business_member_role AS ENUM ('owner', 'admin', 'member');
-- New type for membership status
CREATE TYPE public.business_member_status AS ENUM ('pending', 'accepted', 'declined');

-- Table to link users to businesses
CREATE TABLE public.business_members (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    business_id UUID NOT NULL REFERENCES public.business_locations(id) ON DELETE CASCADE,
    role public.business_member_role NOT NULL DEFAULT 'member',
    status public.business_member_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(user_id, business_id)
);

-- Automatically add business owner as a member with 'owner' role when a business is created.
CREATE OR REPLACE FUNCTION public.add_business_owner_as_member()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.business_members (user_id, business_id, role, status)
    VALUES (NEW.owner_id, NEW.id, 'owner', 'accepted');
    RETURN NEW;
END;
$$;

CREATE TRIGGER on_business_created_add_owner
    AFTER INSERT ON public.business_locations
    FOR EACH ROW
    EXECUTE FUNCTION public.add_business_owner_as_member();

-- Enable RLS and add a basic policy to allow reads for logged-in users.
-- We'll add more specific policies when we build the UI.
ALTER TABLE public.business_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated users to read business members"
ON public.business_members FOR SELECT
TO authenticated
USING (true);

-- Add a column to polls to support organization-specific polls later
ALTER TABLE community_polls ADD COLUMN business_id UUID REFERENCES public.business_locations(id) ON DELETE SET NULL;
