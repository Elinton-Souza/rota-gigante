-- Create table for navigation history
CREATE TABLE public.navigation_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  destination_name TEXT NOT NULL,
  destination_address TEXT,
  latitude NUMERIC NOT NULL,
  longitude NUMERIC NOT NULL,
  navigated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.navigation_history ENABLE ROW LEVEL SECURITY;

-- Users can view their own history
CREATE POLICY "Users can view own navigation history"
ON public.navigation_history
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own history
CREATE POLICY "Users can insert own navigation history"
ON public.navigation_history
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own history
CREATE POLICY "Users can delete own navigation history"
ON public.navigation_history
FOR DELETE
USING (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX idx_navigation_history_user_navigated 
ON public.navigation_history (user_id, navigated_at DESC);