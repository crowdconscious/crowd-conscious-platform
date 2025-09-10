-- Move pg_net extension out of the public schema to satisfy security best practices
-- Creates the extensions schema if it does not exist, then moves the extension
BEGIN;
CREATE SCHEMA IF NOT EXISTS extensions;
ALTER EXTENSION pg_net SET SCHEMA extensions;
COMMIT;