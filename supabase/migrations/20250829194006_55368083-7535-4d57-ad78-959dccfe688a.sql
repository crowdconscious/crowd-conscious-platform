-- Add conscious verification status to brands table
ALTER TABLE public.brands ADD COLUMN IF NOT EXISTS is_conscious_verified BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.brands ADD COLUMN IF NOT EXISTS verification_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.brands ADD COLUMN IF NOT EXISTS certification_count INTEGER NOT NULL DEFAULT 0;

-- Update brand_sponsorships table structure
ALTER TABLE public.brand_sponsorships ADD COLUMN IF NOT EXISTS stripe_session_id TEXT;
ALTER TABLE public.brand_sponsorships ADD COLUMN IF NOT EXISTS stripe_payment_intent_id TEXT;
ALTER TABLE public.brand_sponsorships ADD COLUMN IF NOT EXISTS platform_fee NUMERIC NOT NULL DEFAULT 0;
ALTER TABLE public.brand_sponsorships ADD COLUMN IF NOT EXISTS community_receives NUMERIC NOT NULL DEFAULT 0;

-- Create brand_certifications table to track earned certifications
CREATE TABLE IF NOT EXISTS public.brand_certifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  brand_id UUID NOT NULL REFERENCES public.brands(id) ON DELETE CASCADE,
  certification_type TEXT NOT NULL,
  community_id UUID REFERENCES public.communities(id) ON DELETE SET NULL,
  need_id UUID REFERENCES public.community_needs(id) ON DELETE SET NULL,
  certification_data JSONB DEFAULT '{}',
  earned_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on brand_certifications
ALTER TABLE public.brand_certifications ENABLE ROW LEVEL SECURITY;

-- RLS policies for brand_certifications
CREATE POLICY "Brand owners can manage their certifications" 
ON public.brand_certifications 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM public.brands 
  WHERE brands.id = brand_certifications.brand_id 
  AND brands.user_id = auth.uid()
));

CREATE POLICY "Anyone can view active certifications" 
ON public.brand_certifications 
FOR SELECT 
USING (is_active = true);

-- Function to update brand conscious verification status
CREATE OR REPLACE FUNCTION public.update_brand_conscious_status()
RETURNS TRIGGER AS $$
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
$$ LANGUAGE plpgsql;

-- Trigger to automatically update conscious status
CREATE TRIGGER update_brand_conscious_status_trigger
  AFTER INSERT OR UPDATE ON public.brand_certifications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_brand_conscious_status();

-- Function to handle successful sponsorship payments
CREATE OR REPLACE FUNCTION public.complete_sponsorship_payment(
  sponsorship_id UUID,
  payment_intent_id TEXT
)
RETURNS VOID AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;