-- Allow certification creators to manage questionnaires and questions
DO $$ BEGIN
  -- Certification questionnaires: allow creators to insert/update/delete for their certifications
  BEGIN
    CREATE POLICY "Creators manage their questionnaires"
    ON public.certification_questionnaires
    FOR ALL
    USING (
      auth.role() = 'authenticated' AND EXISTS (
        SELECT 1 FROM public.certifications c
        WHERE c.id = certification_id AND c.created_by = auth.uid()
      )
    )
    WITH CHECK (
      auth.role() = 'authenticated' AND EXISTS (
        SELECT 1 FROM public.certifications c
        WHERE c.id = certification_id AND c.created_by = auth.uid()
      )
    );
  EXCEPTION WHEN duplicate_object THEN NULL; END;

  -- Certification questions: allow creators via questionnaire->certification
  BEGIN
    CREATE POLICY "Creators manage their questions"
    ON public.certification_questions
    FOR ALL
    USING (
      auth.role() = 'authenticated' AND EXISTS (
        SELECT 1 FROM public.certification_questionnaires q
        JOIN public.certifications c ON c.id = q.certification_id
        WHERE q.id = questionnaire_id AND c.created_by = auth.uid()
      )
    )
    WITH CHECK (
      auth.role() = 'authenticated' AND EXISTS (
        SELECT 1 FROM public.certification_questionnaires q
        JOIN public.certifications c ON c.id = q.certification_id
        WHERE q.id = questionnaire_id AND c.created_by = auth.uid()
      )
    );
  EXCEPTION WHEN duplicate_object THEN NULL; END;

  -- Certification question options: allow creators via questionnaire->certification
  BEGIN
    CREATE POLICY "Creators manage their question options"
    ON public.certification_question_options
    FOR ALL
    USING (
      auth.role() = 'authenticated' AND EXISTS (
        SELECT 1 FROM public.certification_questions qq
        JOIN public.certification_questionnaires q ON q.id = qq.questionnaire_id
        JOIN public.certifications c ON c.id = q.certification_id
        WHERE qq.id = question_id AND c.created_by = auth.uid()
      )
    )
    WITH CHECK (
      auth.role() = 'authenticated' AND EXISTS (
        SELECT 1 FROM public.certification_questions qq
        JOIN public.certification_questionnaires q ON q.id = qq.questionnaire_id
        JOIN public.certifications c ON c.id = q.certification_id
        WHERE qq.id = question_id AND c.created_by = auth.uid()
      )
    );
  EXCEPTION WHEN duplicate_object THEN NULL; END;
END $$;