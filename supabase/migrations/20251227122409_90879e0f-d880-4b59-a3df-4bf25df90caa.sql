-- Create enum for cargo types
CREATE TYPE public.cargo_type AS ENUM ('comum', 'perigosa', 'inflamavel', 'refrigerada', 'viva');

-- Create enum for alert types
CREATE TYPE public.alert_type AS ENUM ('interditada', 'fiscalizacao', 'estacionamento_lotado', 'ponte_baixa', 'acidente', 'obra');

-- Create profiles table for vehicle data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  phone TEXT,
  -- Vehicle dimensions
  vehicle_name TEXT,
  vehicle_height DECIMAL(4,2), -- in meters
  vehicle_width DECIMAL(4,2), -- in meters
  vehicle_length DECIMAL(5,2), -- in meters
  vehicle_weight DECIMAL(8,2), -- in kg (PBT)
  cargo_type cargo_type DEFAULT 'comum',
  axle_count INTEGER DEFAULT 2,
  fuel_consumption DECIMAL(4,1), -- km/l average
  -- Preferences
  theme_mode TEXT DEFAULT 'auto', -- 'light', 'dark', 'auto'
  driving_start_time TIMESTAMP WITH TIME ZONE,
  total_driving_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- Create alerts table for community reports
CREATE TABLE public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  alert_type alert_type NOT NULL,
  latitude DECIMAL(10,8) NOT NULL,
  longitude DECIMAL(11,8) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  confirmations INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '2 hours')
);

-- Enable RLS for alerts
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;

-- Alerts are readable by all authenticated users
CREATE POLICY "Authenticated users can view active alerts"
ON public.alerts FOR SELECT
TO authenticated
USING (is_active = true);

CREATE POLICY "Users can create alerts"
ON public.alerts FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own alerts"
ON public.alerts FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name');
  RETURN NEW;
END;
$$;

-- Trigger for new user
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for profile updates
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();