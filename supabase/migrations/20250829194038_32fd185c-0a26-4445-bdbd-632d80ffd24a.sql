-- Fix search path security issues for functions
CREATE OR REPLACE FUNCTION public.update_brand_conscious_status()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Update the brand's certification count and conscious status
  UPDATE public.brands 
  SET 
    certification_count = (
      SELECT COUNT(*) 
      FROM public.brand_certifications 
      WHERE brand_id = NEW.brand_id AND is_active = true
    ),
    is_conscious_verified = (
      SELECT COUNT(*) >= 1 
      FROM public.brand_certifications 
      WHERE brand_id = NEW.brand_id AND is_active = true
    ),
    verification_date = CASE 
      WHEN (SELECT COUNT(*) FROM public.brand_certifications WHERE brand_id = NEW.brand_id AND is_active = true) = 1
      THEN now()
      ELSE verification_date
    END
  WHERE id = NEW.brand_id;
  
  RETURN NEW;
END;
$$;

-- Fix search path for payment completion function
CREATE OR REPLACE FUNCTION public.complete_sponsorship_payment(
  sponsorship_id UUID,
  payment_intent_id TEXT
)
RETURNS VOID 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  sponsorship_record public.brand_sponsorships%ROWTYPE;
BEGIN
  -- Get the sponsorship record
  SELECT * INTO sponsorship_record 
  FROM public.brand_sponsorships 
  WHERE id = sponsorship_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Sponsorship not found';
  END IF;
  
  -- Update sponsorship status
  UPDATE public.brand_sponsorships 
  SET 
    status = 'completed',
    stripe_payment_intent_id = payment_intent_id
  WHERE id = sponsorship_id;
  
  -- Update community need funding
  UPDATE public.community_needs 
  SET current_funding = current_funding + sponsorship_record.community_receives
  WHERE id = sponsorship_record.need_id;
  
  -- Award certification to brand
  INSERT INTO public.brand_certifications (
    brand_id, 
    certification_type, 
    community_id, 
    need_id, 
    certification_data
  ) VALUES (
    sponsorship_record.brand_id,
    'community_supporter',
    sponsorship_record.community_id,
    sponsorship_record.need_id,
    jsonb_build_object(
      'sponsorship_amount', sponsorship_record.amount,
      'sponsorship_id', sponsorship_id
    )
  );
END;
$$;