-- Backfill flags for existing owner/admin memberships
UPDATE public.business_members
SET 
  can_create_polls = true,
  can_post_as_org = true,
  can_apply_for_certifications = true
WHERE role IN ('owner','admin');

-- Ensure trigger function exists (provided in project): public.sync_business_member_flags()
-- Attach triggers to keep flags in sync on insert/update
DROP TRIGGER IF EXISTS business_members_flags_before_insert ON public.business_members;
CREATE TRIGGER business_members_flags_before_insert
BEFORE INSERT ON public.business_members
FOR EACH ROW
EXECUTE FUNCTION public.sync_business_member_flags();

DROP TRIGGER IF EXISTS business_members_flags_before_update ON public.business_members;
CREATE TRIGGER business_members_flags_before_update
BEFORE UPDATE OF role ON public.business_members
FOR EACH ROW
EXECUTE FUNCTION public.sync_business_member_flags();