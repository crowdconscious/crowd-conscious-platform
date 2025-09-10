-- Create enum for invitation status
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'business_invite_status') THEN
    CREATE TYPE public.business_invite_status AS ENUM ('pending','accepted','declined','expired');
  END IF;
END $$;

-- Create business_invitations table
CREATE TABLE IF NOT EXISTS public.business_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES public.business_locations(id) ON DELETE CASCADE,
  inviter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role public.business_member_role NOT NULL DEFAULT 'member',
  status public.business_invite_status NOT NULL DEFAULT 'pending',
  token TEXT NOT NULL DEFAULT substr(replace(gen_random_uuid()::text, '-', ''), 1, 12),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '7 days'),
  accepted_by UUID NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  accepted_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Uniqueness and lookup indexes
CREATE UNIQUE INDEX IF NOT EXISTS idx_business_invitations_token ON public.business_invitations (token);
CREATE INDEX IF NOT EXISTS idx_business_invitations_business ON public.business_invitations (business_id);
CREATE INDEX IF NOT EXISTS idx_business_invitations_email ON public.business_invitations (lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS idx_business_invitations_pending_unique 
ON public.business_invitations (business_id, lower(email)) WHERE status = 'pending';

-- Enable RLS
ALTER TABLE public.business_invitations ENABLE ROW LEVEL SECURITY;

-- Helper function: check if current user's email matches invite email
CREATE OR REPLACE FUNCTION public.email_matches_invite(invite_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND lower(email) = lower(invite_email)
  );
$$;

-- Policies
CREATE POLICY "Managers can view invitations for their business" ON public.business_invitations
FOR SELECT USING (public.is_business_manager(auth.uid(), business_id));

CREATE POLICY "Managers can create invitations" ON public.business_invitations
FOR INSERT WITH CHECK (public.is_business_manager(auth.uid(), business_id));

CREATE POLICY "Managers or invitee can update invitations" ON public.business_invitations
FOR UPDATE USING (public.is_business_manager(auth.uid(), business_id) OR public.email_matches_invite(email))
WITH CHECK (public.is_business_manager(auth.uid(), business_id) OR public.email_matches_invite(email));

CREATE POLICY "Managers can delete invitations" ON public.business_invitations
FOR DELETE USING (public.is_business_manager(auth.uid(), business_id));