-- Fix security warnings for functions by setting search_path

-- Fix calculate_member_rewards function
CREATE OR REPLACE FUNCTION public.calculate_member_rewards(p_community_id UUID, p_user_id UUID)
RETURNS DECIMAL(12,2)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  total_rewards DECIMAL(12,2) := 0;
BEGIN
  -- Calculate total unprocessed rewards
  SELECT COALESCE(SUM(reward_amount), 0) INTO total_rewards
  FROM public.member_activities
  WHERE community_id = p_community_id 
    AND user_id = p_user_id 
    AND is_processed = false;
    
  RETURN total_rewards;
END;
$$;

-- Fix process_reward_distribution function
CREATE OR REPLACE FUNCTION public.process_reward_distribution(p_community_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  processed_count INTEGER := 0;
  activity_rec RECORD;
BEGIN
  -- Process all unprocessed activities
  FOR activity_rec IN 
    SELECT * FROM public.member_activities 
    WHERE community_id = p_community_id AND is_processed = false
  LOOP
    -- Update member rewards
    INSERT INTO public.member_rewards (community_id, user_id, total_earned, available_balance)
    VALUES (p_community_id, activity_rec.user_id, activity_rec.reward_amount, activity_rec.reward_amount)
    ON CONFLICT (community_id, user_id) 
    DO UPDATE SET 
      total_earned = member_rewards.total_earned + activity_rec.reward_amount,
      available_balance = member_rewards.available_balance + activity_rec.reward_amount,
      updated_at = now();
    
    -- Mark activity as processed
    UPDATE public.member_activities 
    SET is_processed = true 
    WHERE id = activity_rec.id;
    
    processed_count := processed_count + 1;
  END LOOP;
  
  RETURN processed_count;
END;
$$;

-- Fix update_updated_at_column function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;