-- Create error logs table for monitoring
CREATE TABLE IF NOT EXISTS error_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid, -- References auth.users but no foreign key constraint
  error_message text NOT NULL,
  error_stack text,
  error_info jsonb DEFAULT '{}',
  url text,
  user_agent text,
  timestamp timestamp with time zone DEFAULT now(),
  resolved boolean DEFAULT false,
  severity text DEFAULT 'error' CHECK (severity IN ('low', 'medium', 'high', 'critical'))
);

-- Enable RLS
ALTER TABLE error_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for error logs
CREATE POLICY "Users can create error logs" ON error_logs
  FOR INSERT WITH CHECK (true); -- Allow anyone to log errors

CREATE POLICY "Admins can view all error logs" ON error_logs
  FOR SELECT USING (has_role(auth.uid(), 'admin'::user_role));

CREATE POLICY "Users can view their own error logs" ON error_logs
  FOR SELECT USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_error_logs_user_id ON error_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_error_logs_timestamp ON error_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_error_logs_severity ON error_logs(severity);
CREATE INDEX IF NOT EXISTS idx_error_logs_resolved ON error_logs(resolved);

-- Function to log errors (fixed parameter order)
CREATE OR REPLACE FUNCTION log_error(
  p_error_message text,
  p_error_stack text DEFAULT NULL,
  p_error_info jsonb DEFAULT '{}',
  p_url text DEFAULT NULL,
  p_user_agent text DEFAULT NULL,
  p_severity text DEFAULT 'error',
  p_user_id uuid DEFAULT auth.uid()
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_log_id uuid;
BEGIN
  INSERT INTO error_logs (
    user_id, error_message, error_stack, error_info,
    url, user_agent, severity
  ) VALUES (
    p_user_id, p_error_message, p_error_stack, p_error_info,
    p_url, p_user_agent, p_severity
  ) RETURNING id INTO v_log_id;
  
  RETURN v_log_id;
END;
$$;

-- Function to get error statistics
CREATE OR REPLACE FUNCTION get_error_stats(
  p_start_date timestamp with time zone DEFAULT (now() - interval '7 days'),
  p_end_date timestamp with time zone DEFAULT now()
) RETURNS TABLE(
  total_errors bigint,
  critical_errors bigint,
  resolved_errors bigint,
  most_common_error text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only allow admins to view error statistics
  IF NOT has_role(auth.uid(), 'admin'::user_role) THEN
    RAISE EXCEPTION 'Access denied. Admin role required.';
  END IF;

  RETURN QUERY
  SELECT 
    COUNT(*)::bigint as total_errors,
    COUNT(*) FILTER (WHERE severity = 'critical')::bigint as critical_errors,
    COUNT(*) FILTER (WHERE resolved = true)::bigint as resolved_errors,
    (
      SELECT error_message 
      FROM error_logs 
      WHERE timestamp BETWEEN p_start_date AND p_end_date
      GROUP BY error_message 
      ORDER BY COUNT(*) DESC 
      LIMIT 1
    ) as most_common_error
  FROM error_logs
  WHERE timestamp BETWEEN p_start_date AND p_end_date;
END;
$$;