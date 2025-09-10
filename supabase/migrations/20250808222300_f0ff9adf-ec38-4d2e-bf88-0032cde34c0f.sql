-- Update dynamic pricing to linear formula: price = $10 * (1 + 0.1 * number_of_purchases)
-- Replaces previous exponential pricing implementation

CREATE OR REPLACE FUNCTION public.get_certification_price(p_certification_id uuid)
RETURNS integer
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  base_cents integer := 1000; -- $10
  paid_count integer := 0;
  price_cents numeric;
BEGIN
  SELECT COUNT(*) INTO paid_count
  FROM public.certification_purchases
  WHERE certification_id = p_certification_id
    AND status = 'paid';

  -- Linear growth: +10% of base price per paid purchase
  price_cents := base_cents * (1 + 0.1 * paid_count);
  RETURN CEIL(price_cents)::int;
END;
$function$;