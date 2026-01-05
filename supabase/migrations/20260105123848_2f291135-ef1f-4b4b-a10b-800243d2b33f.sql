-- Add DELETE policy for alerts table so users can remove their own location data
CREATE POLICY "Users can delete own alerts"
ON public.alerts FOR DELETE
TO authenticated
USING (auth.uid() = user_id);