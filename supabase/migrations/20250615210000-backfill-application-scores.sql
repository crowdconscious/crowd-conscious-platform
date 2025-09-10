
-- Backfill scores for existing applications that have questionnaire answers but no score.
DO $$
DECLARE
    app_record RECORD;
    total_score INT;
BEGIN
    FOR app_record IN 
        SELECT id FROM public.certification_applications 
        WHERE score IS NULL AND EXISTS (
            SELECT 1 FROM public.certification_application_answers 
            WHERE application_id = public.certification_applications.id
        ) 
    LOOP
        -- Calculate the sum of values for the selected options for the given application
        SELECT COALESCE(SUM(o.value), 0)
        INTO total_score
        FROM public.certification_application_answers a
        JOIN public.certification_question_options o ON a.selected_option_id = o.id
        WHERE a.application_id = app_record.id;

        -- Update the score in the certification_applications table
        UPDATE public.certification_applications
        SET score = total_score
        WHERE id = app_record.id;
    END LOOP;
END;
$$;
