-- Create table for tracking API usage per user/endpoint
CREATE TABLE public.user_api_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  endpoint TEXT NOT NULL,
  request_count INTEGER DEFAULT 1,
  reset_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, endpoint, reset_at)
);

-- Enable RLS: Users can only see their own usage
ALTER TABLE public.user_api_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own usage"
  ON public.user_api_usage FOR SELECT
  USING (auth.uid() = user_id);

-- Function to check and increment usage (SECURITY DEFINER to bypass RLS for insert/update)
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_user_id UUID,
  p_endpoint TEXT,
  p_max_requests INTEGER,
  p_window_hours INTEGER
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_window TIMESTAMP WITH TIME ZONE;
  v_current_count INTEGER;
BEGIN
  -- Calculate current window start (truncated to hour)
  v_current_window := date_trunc('hour', now());
  
  -- Get or create usage record, atomically incrementing count
  INSERT INTO user_api_usage (user_id, endpoint, request_count, reset_at)
  VALUES (p_user_id, p_endpoint, 1, v_current_window + (p_window_hours || ' hours')::interval)
  ON CONFLICT (user_id, endpoint, reset_at)
  DO UPDATE SET request_count = user_api_usage.request_count + 1
  RETURNING request_count INTO v_current_count;
  
  -- Check if under limit
  RETURN v_current_count <= p_max_requests;
END;
$$;

-- Cleanup function to remove old usage records (can be called via cron or manually)
CREATE OR REPLACE FUNCTION public.cleanup_old_api_usage()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM user_api_usage WHERE reset_at < now() - interval '24 hours';
END;
$$;