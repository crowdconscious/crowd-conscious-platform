
-- This trigger will automatically add a business owner to the members table
-- when a new business location is created. This ensures consistency for new entries.
CREATE TRIGGER on_business_creation_add_owner_as_member
  AFTER INSERT ON public.business_locations
  FOR EACH ROW
  EXECUTE FUNCTION public.add_business_owner_as_member();

-- This function checks if a user is associated with any business,
-- either as a member or as a direct owner. This covers existing businesses
-- that might have been created before the trigger was in place.
CREATE OR REPLACE FUNCTION public.is_business_associated(p_user_id uuid)
RETURNS BOOLEAN AS $$
DECLARE
  is_associated BOOLEAN;
BEGIN
  SELECT EXISTS (
    -- Check if user is in business_members with accepted status or owner/admin role
    SELECT 1 FROM public.business_members
    WHERE user_id = p_user_id AND (status = 'accepted' OR role IN ('owner', 'admin'))
    UNION
    -- Check if user is an owner in business_locations
    SELECT 1 FROM public.business_locations
    WHERE owner_id = p_user_id
  ) INTO is_associated;

  RETURN is_associated;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;
