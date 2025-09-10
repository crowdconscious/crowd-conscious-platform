
-- Add a 'value' column to the question options table to store points for each answer.
ALTER TABLE public.certification_question_options
ADD COLUMN value INT;

-- Add a check constraint to ensure the value is between 1 and 5, while allowing it to be null
-- so existing questionnaires without scores don't break.
ALTER TABLE public.certification_question_options
ADD CONSTRAINT value_check CHECK (value IS NULL OR (value >= 1 AND value <= 5));

-- Add a 'score' column to the applications table to store the total questionnaire score.
ALTER TABLE public.certification_applications
ADD COLUMN score INT;

-- Function to calculate the total score from answers and update the application
CREATE OR REPLACE FUNCTION public.calculate_and_update_application_score()
RETURNS TRIGGER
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
  WHERE a.application_id = NEW.application_id;

  -- Update the score in the certification_applications table
  UPDATE public.certification_applications
  SET score = total_score
  WHERE id = NEW.application_id;
  
  RETURN NEW;
END;
$$;

-- Trigger to execute the function after a new answer is inserted
CREATE TRIGGER on_new_answer_created
  AFTER INSERT ON public.certification_application_answers
  FOR EACH ROW
  EXECUTE FUNCTION public.calculate_and_update_application_score();
