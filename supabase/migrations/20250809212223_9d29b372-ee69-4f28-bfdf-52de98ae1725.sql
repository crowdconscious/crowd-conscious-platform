-- Recreate pg_net extension in the extensions schema (ALTER SET SCHEMA not supported)
BEGIN;
CREATE SCHEMA IF NOT EXISTS extensions;
DROP EXTENSION IF EXISTS pg_net;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;
COMMIT;