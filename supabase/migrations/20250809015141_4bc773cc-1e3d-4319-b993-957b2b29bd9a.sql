-- Ensure the extensions schema exists
CREATE SCHEMA IF NOT EXISTS extensions;

-- Move pg_net extension out of public into extensions schema
ALTER EXTENSION pg_net SET SCHEMA extensions;