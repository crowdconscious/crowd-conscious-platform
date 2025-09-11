-- Create sponsorship_requests table for managing brand sponsorship proposals
CREATE TABLE IF NOT EXISTS public.sponsorship_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Core request data
  community_id UUID NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  need_id UUID NOT NULL REFERENCES public.community_needs(id) ON DELETE CASCADE,
  brand_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Brand information
  sponsor_name TEXT NOT NULL,
  sponsor_email TEXT NOT NULL,
  message TEXT,
  
  -- Financial details
  proposed_amount DECIMAL(10,2) NOT NULL CHECK (proposed_amount > 0),
  platform_commission DECIMAL(10,2) NOT NULL DEFAULT 0,
  net_amount DECIMAL(10,2) NOT NULL CHECK (net_amount > 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  
  -- Request status and workflow
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'expired')),
  review_deadline TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days'),
  
  -- Community voting/review
  community_votes_approve INTEGER DEFAULT 0,
  community_votes_reject INTEGER DEFAULT 0,
  votes_required INTEGER DEFAULT 3, -- Number of community votes needed
  
  -- Approval workflow
  approved_by UUID REFERENCES auth.users(id), -- Community admin/founder who approved
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  rejected_by UUID REFERENCES auth.users(id),
  rejected_at TIMESTAMPTZ,
  
  -- Payment processing (for when approved)
  stripe_payment_intent_id TEXT,
  payment_status TEXT DEFAULT 'not_started' CHECK (payment_status IN ('not_started', 'pending', 'processing', 'completed', 'failed')),
  payment_completed_at TIMESTAMPTZ,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_community ON public.sponsorship_requests(community_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_need ON public.sponsorship_requests(need_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_brand ON public.sponsorship_requests(brand_user_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_status ON public.sponsorship_requests(status);
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_created ON public.sponsorship_requests(created_at DESC);

-- Create a view for community members to see pending requests with brand info
CREATE OR REPLACE VIEW public.community_sponsorship_requests AS
SELECT 
  sr.*,
  cn.title as need_title,
  cn.description as need_description,
  cn.funding_goal as need_funding_goal,
  cn.current_funding as need_current_funding,
  p.full_name as brand_full_name,
  p.avatar_url as brand_avatar_url,
  c.name as community_name
FROM public.sponsorship_requests sr
JOIN public.community_needs cn ON sr.need_id = cn.id
JOIN public.profiles p ON sr.brand_user_id = p.id
JOIN public.communities c ON sr.community_id = c.id;

-- Enable RLS
ALTER TABLE public.sponsorship_requests ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Community members can view requests for their communities
CREATE POLICY "Community members can view sponsorship requests" 
ON public.sponsorship_requests 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.community_members cm
    WHERE cm.community_id = sponsorship_requests.community_id
    AND cm.user_id = auth.uid()
  )
);

-- Brand users can view their own requests
CREATE POLICY "Brands can view their own requests" 
ON public.sponsorship_requests 
FOR SELECT 
USING (brand_user_id = auth.uid());

-- Brand users can create new requests
CREATE POLICY "Brands can create sponsorship requests" 
ON public.sponsorship_requests 
FOR INSERT 
WITH CHECK (
  brand_user_id = auth.uid() 
  AND EXISTS (
    SELECT 1 FROM public.profiles p 
    WHERE p.id = auth.uid() 
    AND p.user_type = 'brand'
  )
);

-- Community founders/admins can update request status
CREATE POLICY "Community leaders can update request status" 
ON public.sponsorship_requests 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.community_members cm
    WHERE cm.community_id = sponsorship_requests.community_id
    AND cm.user_id = auth.uid()
    AND cm.role IN ('founder', 'admin')
  )
);

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_sponsorship_requests_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_sponsorship_requests_updated_at
  BEFORE UPDATE ON public.sponsorship_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_sponsorship_requests_updated_at();

-- Function to handle sponsorship request voting
CREATE OR REPLACE FUNCTION vote_on_sponsorship_request(
  request_id UUID,
  vote_type TEXT -- 'approve' or 'reject'
)
RETURNS JSONB AS $$
DECLARE
  request_record public.sponsorship_requests%ROWTYPE;
  voter_id UUID := auth.uid();
  new_status TEXT;
BEGIN
  -- Get the request
  SELECT * INTO request_record 
  FROM public.sponsorship_requests 
  WHERE id = request_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Request not found');
  END IF;
  
  -- Check if user is a community member
  IF NOT EXISTS (
    SELECT 1 FROM public.community_members cm
    WHERE cm.community_id = request_record.community_id
    AND cm.user_id = voter_id
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not a community member');
  END IF;
  
  -- Update vote counts
  IF vote_type = 'approve' THEN
    UPDATE public.sponsorship_requests 
    SET community_votes_approve = community_votes_approve + 1
    WHERE id = request_id;
  ELSIF vote_type = 'reject' THEN
    UPDATE public.sponsorship_requests 
    SET community_votes_reject = community_votes_reject + 1
    WHERE id = request_id;
  ELSE
    RETURN jsonb_build_object('success', false, 'error', 'Invalid vote type');
  END IF;
  
  -- Check if enough votes to approve/reject
  SELECT * INTO request_record 
  FROM public.sponsorship_requests 
  WHERE id = request_id;
  
  IF request_record.community_votes_approve >= request_record.votes_required THEN
    new_status := 'approved';
    UPDATE public.sponsorship_requests 
    SET status = new_status, approved_by = voter_id, approved_at = NOW()
    WHERE id = request_id;
  ELSIF request_record.community_votes_reject >= request_record.votes_required THEN
    new_status := 'rejected';
    UPDATE public.sponsorship_requests 
    SET status = new_status, rejected_by = voter_id, rejected_at = NOW()
    WHERE id = request_id;
  ELSE
    new_status := 'under_review';
    UPDATE public.sponsorship_requests 
    SET status = new_status
    WHERE id = request_id;
  END IF;
  
  RETURN jsonb_build_object(
    'success', true, 
    'new_status', new_status,
    'votes_approve', request_record.community_votes_approve,
    'votes_reject', request_record.community_votes_reject
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
