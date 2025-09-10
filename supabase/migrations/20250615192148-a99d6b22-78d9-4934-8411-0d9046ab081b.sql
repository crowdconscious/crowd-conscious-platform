
-- Drop the existing trigger and function for score calculation
DROP TRIGGER IF EXISTS on_new_answer_created ON public.certification_application_answers;
DROP FUNCTION IF EXISTS public.calculate_and_update_application_score();

-- Create a new function to calculate and update the score, to be called via RPC
CREATE OR REPLACE FUNCTION public.update_application_score(p_application_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total_score INT;
BEGIN
  -- Calculate the sum of values for the selected options for the given application
  SELECT COALESCE(SUM(o.value), 0)
  INTO total_score
  FROM public.certification_application_answers a
  JOIN public.certification_question_options o ON a.selected_option_id = o.id
  WHERE a.application_id = p_application_id;

  -- Update the score in the certification_applications table
  UPDATE public.certification_applications
  SET score = total_score
  WHERE id = p_application_id;
END;
$$;
