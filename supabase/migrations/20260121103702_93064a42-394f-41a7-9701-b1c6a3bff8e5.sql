-- Fix profiles table: Drop and recreate SELECT policy to explicitly require authentication
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = id);

-- Fix navigation_history table: Drop and recreate SELECT policy to explicitly require authentication
DROP POLICY IF EXISTS "Users can view own navigation history" ON public.navigation_history;
CREATE POLICY "Users can view own navigation history" 
ON public.navigation_history 
FOR SELECT 
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Also fix DELETE policy on navigation_history to explicitly require authentication
DROP POLICY IF EXISTS "Users can delete own navigation history" ON public.navigation_history;
CREATE POLICY "Users can delete own navigation history" 
ON public.navigation_history 
FOR DELETE 
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Fix INSERT policy on navigation_history to explicitly require authentication
DROP POLICY IF EXISTS "Users can insert own navigation history" ON public.navigation_history;
CREATE POLICY "Users can insert own navigation history" 
ON public.navigation_history 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = user_id);

-- Fix INSERT policy on profiles to explicitly require authentication
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL AND auth.uid() = id);

-- Fix UPDATE policy on profiles to explicitly require authentication
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() IS NOT NULL AND auth.uid() = id);