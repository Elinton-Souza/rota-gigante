-- Fix alerts SELECT policy to require authentication
-- This prevents anonymous users from viewing any alerts

-- Drop the existing SELECT policy on alerts
DROP POLICY IF EXISTS "Authenticated users can view active alerts" ON public.alerts;

-- Create a new SELECT policy that requires authentication
-- The USING clause combines both authentication check and active status
CREATE POLICY "Authenticated users can view active alerts"
ON public.alerts
FOR SELECT
USING (
  auth.uid() IS NOT NULL 
  AND is_active = true
);