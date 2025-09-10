-- 1) Add publish flag to certifications
ALTER TABLE public.certifications 
  ADD COLUMN IF NOT EXISTS is_published boolean NOT NULL DEFAULT false;

-- 2) Enforce minimum collaborators (>=3) before publishing
CREATE OR REPLACE FUNCTION public.validate_min_collaborators_on_publish()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  collab_count int;
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.is_published = true AND (OLD.is_published IS DISTINCT FROM NEW.is_published) THEN
    SELECT COUNT(*) INTO collab_count
    FROM public.certification_collaborators cc
    WHERE cc.certification_id = NEW.id;

    IF collab_count < 3 THEN
      RAISE EXCEPTION 'At least 3 collaborators are required before publishing this certification';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_min_collaborators ON public.certifications;
CREATE TRIGGER trg_validate_min_collaborators
BEFORE UPDATE ON public.certifications
FOR EACH ROW
EXECUTE FUNCTION public.validate_min_collaborators_on_publish();

-- 3) Auto-assign equal ownerships between creators and the platform upon publish
CREATE OR REPLACE FUNCTION public.setup_certification_ownerships(p_certification_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  owners uuid[];
  total_owners int;
  i uuid;
  share numeric;
BEGIN
  -- If ownerships already exist for this certification, do nothing
  IF EXISTS (
    SELECT 1 FROM public.certification_ownerships WHERE certification_id = p_certification_id
  ) THEN
    RETURN;
  END IF;

  -- Collect creator + collaborators
  SELECT array_agg(u) INTO owners FROM (
    SELECT created_by AS u FROM public.certifications WHERE id = p_certification_id
    UNION
    SELECT user_id AS u FROM public.certification_collaborators WHERE certification_id = p_certification_id
  ) t;

  IF owners IS NULL OR array_length(owners,1) IS NULL THEN
    RETURN;
  END IF;

  total_owners := array_length(owners,1) + 1; -- +1 for platform
  share := round( (100::numeric / total_owners)::numeric, 2);

  -- Insert user owners
  FOREACH i IN ARRAY owners LOOP
    INSERT INTO public.certification_ownerships (certification_id, user_id, owner_type, share_percent)
    VALUES (p_certification_id, i, 'user', share)
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- Insert platform owner
  INSERT INTO public.certification_ownerships (certification_id, user_id, owner_type, share_percent)
  VALUES (p_certification_id, NULL, 'platform', share)
  ON CONFLICT DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_certification_publish()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.is_published = true AND (OLD.is_published IS DISTINCT FROM NEW.is_published) THEN
    PERFORM public.setup_certification_ownerships(NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_handle_certification_publish ON public.certifications;
CREATE TRIGGER trg_handle_certification_publish
AFTER UPDATE ON public.certifications
FOR EACH ROW
EXECUTE FUNCTION public.handle_certification_publish();

-- 4) Dynamic pricing based on paid purchases count
CREATE OR REPLACE FUNCTION public.get_certification_price(p_certification_id uuid)
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  base_cents integer := 1000; -- $10
  growth_rate numeric := 1.05; -- 5% step per paid purchase
  paid_count integer := 0;
  price_cents numeric;
BEGIN
  SELECT COUNT(*) INTO paid_count
  FROM public.certification_purchases
  WHERE certification_id = p_certification_id
    AND status = 'paid';

  price_cents := base_cents * power(growth_rate, paid_count);
  RETURN CEIL(price_cents)::int;
END;
$$;

-- 5) Helpful indexes for purchase lookups
CREATE INDEX IF NOT EXISTS idx_cert_purchases_cert_status ON public.certification_purchases (certification_id, status);
CREATE INDEX IF NOT EXISTS idx_cert_purchases_buyer ON public.certification_purchases (buyer_id);

-- 6) Disable tier gating at DB level (always allow)
CREATE OR REPLACE FUNCTION public.can_user_perform_action(p_user_id uuid, p_feature_name text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT true;
$$;