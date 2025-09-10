
-- Create a table for user feedback
CREATE TABLE public.user_feedback (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  feedback_type TEXT NOT NULL CHECK (feedback_type IN ('brand', 'community')),
  business_id UUID REFERENCES public.business_locations(id) NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security (RLS)
ALTER TABLE public.user_feedback ENABLE ROW LEVEL SECURITY;

-- Create policy that allows users to view all feedback (for recent feedback display)
CREATE POLICY "Users can view all feedback" 
  ON public.user_feedback 
  FOR SELECT 
  USING (true);

-- Create policy that allows users to insert their own feedback
CREATE POLICY "Users can create their own feedback" 
  ON public.user_feedback 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Create policy that allows users to update their own feedback
CREATE POLICY "Users can update their own feedback" 
  ON public.user_feedback 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create policy that allows users to delete their own feedback
CREATE POLICY "Users can delete their own feedback" 
  ON public.user_feedback 
  FOR DELETE 
  USING (auth.uid() = user_id);
