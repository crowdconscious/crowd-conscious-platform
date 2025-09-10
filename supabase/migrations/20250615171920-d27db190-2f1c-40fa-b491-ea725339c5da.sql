
-- Table to hold the questionnaire associated with a certification
CREATE TABLE public.certification_questionnaires (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  certification_id UUID NOT NULL UNIQUE REFERENCES public.certifications(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table to hold the questions for a questionnaire
CREATE TABLE public.certification_questions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  questionnaire_id UUID NOT NULL REFERENCES public.certification_questionnaires(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_order INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table to hold the options for a question
CREATE TABLE public.certification_question_options (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question_id UUID NOT NULL REFERENCES public.certification_questions(id) ON DELETE CASCADE,
  option_text TEXT NOT NULL,
  option_order INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table to store answers for a certification application
CREATE TABLE public.certification_application_answers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID NOT NULL REFERENCES public.certification_applications(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.certification_questions(id) ON DELETE CASCADE,
  selected_option_id UUID NOT NULL REFERENCES public.certification_question_options(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT unique_application_question_answer UNIQUE (application_id, question_id)
);

-- Enable RLS for the new tables
ALTER TABLE public.certification_questionnaires ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certification_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certification_question_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certification_application_answers ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Admins can do anything on questionnaires
CREATE POLICY "Allow full access to admins on questionnaires"
ON public.certification_questionnaires
FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Authenticated users can read questionnaires
CREATE POLICY "Allow authenticated users to read questionnaires"
ON public.certification_questionnaires
FOR SELECT
USING (auth.role() = 'authenticated');


-- Admins can do anything on questions
CREATE POLICY "Allow full access to admins on questions"
ON public.certification_questions
FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Authenticated users can read questions
CREATE POLICY "Allow authenticated users to read questions"
ON public.certification_questions
FOR SELECT
USING (auth.role() = 'authenticated');


-- Admins can do anything on options
CREATE POLICY "Allow full access to admins on options"
ON public.certification_question_options
FOR ALL
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Authenticated users can read options
CREATE POLICY "Allow authenticated users to read options"
ON public.certification_question_options
FOR SELECT
USING (auth.role() = 'authenticated');


-- Admins can read all answers
CREATE POLICY "Allow admins to read all answers"
ON public.certification_application_answers
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Users can insert their own answers
CREATE POLICY "Allow users to insert their own answers"
ON public.certification_application_answers
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.certification_applications
    WHERE id = application_id AND applicant_id = auth.uid()
  )
);

-- Users can view their own answers
CREATE POLICY "Allow users to view their own answers"
ON public.certification_application_answers
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM public.certification_applications
    WHERE id = application_id AND applicant_id = auth.uid()
  )
);
