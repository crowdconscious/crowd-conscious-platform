# Step-by-Step Sponsorship Setup

If you encounter SQL parsing errors, try running these statements one by one in Supabase SQL Editor:

## Step 1: Create the main table
```sql
CREATE TABLE IF NOT EXISTS public.sponsorship_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  need_id UUID NOT NULL REFERENCES public.community_needs(id) ON DELETE CASCADE,
  brand_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sponsor_name TEXT NOT NULL,
  sponsor_email TEXT NOT NULL,
  message TEXT,
  proposed_amount DECIMAL(10,2) NOT NULL CHECK (proposed_amount > 0),
  platform_commission DECIMAL(10,2) NOT NULL DEFAULT 0,
  net_amount DECIMAL(10,2) NOT NULL CHECK (net_amount > 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'under_review', 'approved', 'rejected', 'expired')),
  review_deadline TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '7 days'),
  community_votes_approve INTEGER DEFAULT 0,
  community_votes_reject INTEGER DEFAULT 0,
  votes_required INTEGER DEFAULT 3,
  approved_by UUID REFERENCES auth.users(id),
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  rejected_by UUID REFERENCES auth.users(id),
  rejected_at TIMESTAMPTZ,
  stripe_payment_intent_id TEXT,
  payment_status TEXT DEFAULT 'not_started' CHECK (payment_status IN ('not_started', 'pending', 'processing', 'completed', 'failed')),
  payment_completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

## Step 2: Create indexes
```sql
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_community ON public.sponsorship_requests(community_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_need ON public.sponsorship_requests(need_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_brand ON public.sponsorship_requests(brand_user_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_status ON public.sponsorship_requests(status);
CREATE INDEX IF NOT EXISTS idx_sponsorship_requests_created ON public.sponsorship_requests(created_at DESC);
```

## Step 3: Create the view
```sql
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
```

## Step 4: Enable RLS
```sql
ALTER TABLE public.sponsorship_requests ENABLE ROW LEVEL SECURITY;
```

## Step 5: Create RLS policies (run each separately)
```sql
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
```

```sql
CREATE POLICY "Brands can view their own requests" 
ON public.sponsorship_requests 
FOR SELECT 
USING (brand_user_id = auth.uid());
```

```sql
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
```

```sql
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
```

## Step 6: Create the trigger function
```sql
CREATE OR REPLACE FUNCTION update_sponsorship_requests_updated_at()
RETURNS TRIGGER AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$ LANGUAGE plpgsql;
```

## Step 7: Create the trigger
```sql
CREATE TRIGGER update_sponsorship_requests_updated_at
  BEFORE UPDATE ON public.sponsorship_requests
  FOR EACH ROW
  EXECUTE FUNCTION update_sponsorship_requests_updated_at();
```

## Step 8: Create the voting function
```sql
CREATE OR REPLACE FUNCTION vote_on_sponsorship_request(
  request_id UUID,
  vote_type TEXT
)
RETURNS JSONB AS $function$
DECLARE
  request_record public.sponsorship_requests%ROWTYPE;
  voter_id UUID := auth.uid();
  new_status TEXT;
BEGIN
  SELECT * INTO request_record 
  FROM public.sponsorship_requests 
  WHERE id = request_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Request not found');
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM public.community_members cm
    WHERE cm.community_id = request_record.community_id
    AND cm.user_id = voter_id
  ) THEN
    RETURN jsonb_build_object('success', false, 'error', 'Not a community member');
  END IF;
  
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
$function$ LANGUAGE plpgsql SECURITY DEFINER;
```

## Verification
After running all steps, test with:
```sql
SELECT * FROM public.sponsorship_requests LIMIT 1;
```

If successful, refresh your app and the sponsorship system should work!
