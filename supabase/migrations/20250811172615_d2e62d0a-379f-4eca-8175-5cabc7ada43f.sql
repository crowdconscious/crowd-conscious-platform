-- Safer creation of enum types using DO blocks
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'manifest_metric') THEN
    CREATE TYPE public.manifest_metric AS ENUM (
      'water',
      'air',
      'cities',
      'fair_trade',
      'circular_economy'
    );
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'cert_media_type') THEN
    CREATE TYPE public.cert_media_type AS ENUM ('logo','image','video','document','evidence');
  END IF;
END$$;
