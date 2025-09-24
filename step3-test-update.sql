-- STEP 3: Test that community updates work
-- Run this after step1 and step2

-- Simple test update (changes name to same value - safe)
UPDATE communities 
SET name = name
WHERE creator_id = auth.uid()
RETURNING id, name, logo_url, website_url, location_address;

-- This should return your community data with the new columns
