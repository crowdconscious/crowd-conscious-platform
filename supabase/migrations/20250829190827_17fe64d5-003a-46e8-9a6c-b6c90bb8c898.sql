-- Fix security warnings
-- 1. Fix function search path issues
ALTER FUNCTION public.update_updated_at_column() SECURITY DEFINER SET search_path = public;