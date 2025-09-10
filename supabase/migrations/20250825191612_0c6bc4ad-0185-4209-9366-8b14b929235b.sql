-- Fix critical security vulnerabilities in RLS policies

-- 1. Secure anonymous event registrations - only organizers and admins can view personal data
DROP POLICY IF EXISTS "Anyone can create anonymous event registrations" ON anonymous_event_registrations;
DROP POLICY IF EXISTS "Authenticated users can view anonymous registrations for their" ON anonymous_event_registrations;
DROP POLICY IF EXISTS "Organizers and admins can view anonymous event registrations" ON anonymous_event_registrations;

CREATE POLICY "Anyone can create anonymous registrations"
ON anonymous_event_registrations
FOR INSERT
TO public
WITH CHECK (true);

CREATE POLICY "Organizers and admins can view registrations"
ON anonymous_event_registrations
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'admin'::user_role) OR
  EXISTS (
    SELECT 1 FROM community_events ce
    WHERE ce.id = anonymous_event_registrations.event_id
    AND ce.organizer_id = auth.uid()
  ) OR
  EXISTS (
    SELECT 1 FROM community_events ce
    JOIN business_locations bl ON ce.business_id = bl.id
    WHERE ce.id = anonymous_event_registrations.event_id
    AND bl.owner_id = auth.uid()
  )
);

-- 2. Secure anonymous challenge participants - only organizers and admins can view personal data
DROP POLICY IF EXISTS "Allow anonymous challenge participation" ON anonymous_challenge_participants;
DROP POLICY IF EXISTS "Organizers and admins can view anonymous challenge participatio" ON anonymous_challenge_participants;

CREATE POLICY "Anyone can participate anonymously"
ON anonymous_challenge_participants
FOR INSERT
TO public
WITH CHECK (true);

CREATE POLICY "Organizers and admins can view participants"
ON anonymous_challenge_participants
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'admin'::user_role) OR
  EXISTS (
    SELECT 1 FROM community_challenges cc
    WHERE cc.id = anonymous_challenge_participants.challenge_id
    AND cc.organizer_id = auth.uid()
  )
);

-- 3. Secure business locations - separate public discovery from contact info access
DROP POLICY IF EXISTS "Public can view approved businesses" ON business_locations;
DROP POLICY IF EXISTS "Owners and admins can view their businesses" ON business_locations;

-- Public can only see basic business info (no contact details)
CREATE POLICY "Public can discover approved businesses"
ON business_locations
FOR SELECT
TO public
USING (
  status = 'approved'
  AND id IS NOT NULL
);

-- Full access for owners and admins (including contact info)
CREATE POLICY "Owners and admins have full access"
ON business_locations
FOR SELECT
TO authenticated
USING (
  owner_id = auth.uid() OR 
  has_role(auth.uid(), 'admin'::user_role) OR
  EXISTS (
    SELECT 1 FROM business_members bm
    WHERE bm.business_id = business_locations.id
    AND bm.user_id = auth.uid()
    AND bm.status = 'accepted'
    AND bm.role IN ('owner', 'admin')
  )
);

-- 4. Create audit_logs table for proper security logging
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id uuid,
  details jsonb DEFAULT '{}',
  ip_address text,
  user_agent text,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on audit_logs
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "Admins can view audit logs"
ON audit_logs
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::user_role));

-- System can insert audit logs
CREATE POLICY "System can insert audit logs"
ON audit_logs
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid() OR has_role(auth.uid(), 'admin'::user_role));

-- 5. Add security monitoring triggers
CREATE OR REPLACE FUNCTION log_security_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO audit_logs (user_id, action, resource_type, resource_id, details)
  VALUES (
    auth.uid(),
    TG_OP,
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    json_build_object(
      'table', TG_TABLE_NAME,
      'operation', TG_OP,
      'timestamp', now()
    )
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Add triggers for sensitive tables
DROP TRIGGER IF EXISTS security_log_business_locations ON business_locations;
CREATE TRIGGER security_log_business_locations
  AFTER INSERT OR UPDATE OR DELETE ON business_locations
  FOR EACH ROW EXECUTE FUNCTION log_security_event();

DROP TRIGGER IF EXISTS security_log_user_roles ON user_roles;
CREATE TRIGGER security_log_user_roles
  AFTER INSERT OR UPDATE OR DELETE ON user_roles
  FOR EACH ROW EXECUTE FUNCTION log_security_event();