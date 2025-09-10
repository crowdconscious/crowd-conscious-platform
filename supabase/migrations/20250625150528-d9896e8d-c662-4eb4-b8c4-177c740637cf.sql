
-- Fix the generate_link_token function to use the correct Postgres function
CREATE OR REPLACE FUNCTION public.generate_link_token()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  token TEXT;
  exists_token BOOLEAN;
BEGIN
  LOOP
    -- Generate a random 12-character token using gen_random_uuid instead
    token := encode(decode(replace(gen_random_uuid()::text, '-', ''), 'hex'), 'base64');
    token := replace(replace(replace(token, '+', ''), '/', ''), '=', '');
    token := substr(token, 1, 12);
    
    -- Check if token already exists
    SELECT EXISTS(
      SELECT 1 FROM public.shareable_links WHERE link_token = token
    ) INTO exists_token;
    
    -- Exit loop if token is unique
    IF NOT exists_token THEN
      EXIT;
    END IF;
  END LOOP;
  
  RETURN token;
END;
$function$
