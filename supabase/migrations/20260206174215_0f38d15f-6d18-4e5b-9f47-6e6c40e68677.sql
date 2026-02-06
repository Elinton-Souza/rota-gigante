-- =====================================================
-- FASE 1: DIFERENCIAÇÃO DO ROTA GIGANTE
-- Diário de Bordo Digital (Lei 13.103/2015)
-- =====================================================

-- Tabela para registro de jornadas de trabalho
CREATE TABLE public.driving_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  end_time TIMESTAMP WITH TIME ZONE,
  distance_km NUMERIC DEFAULT 0,
  break_minutes INTEGER DEFAULT 0,
  log_type TEXT NOT NULL DEFAULT 'driving', -- 'driving', 'break', 'rest'
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Índices para performance
CREATE INDEX idx_driving_log_user_id ON public.driving_log(user_id);
CREATE INDEX idx_driving_log_start_time ON public.driving_log(start_time DESC);
CREATE INDEX idx_driving_log_log_type ON public.driving_log(log_type);

-- Habilitar RLS
ALTER TABLE public.driving_log ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança
CREATE POLICY "Users can view own driving logs"
  ON public.driving_log
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own driving logs"
  ON public.driving_log
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own driving logs"
  ON public.driving_log
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own driving logs"
  ON public.driving_log
  FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- Adicionar novos tipos de alerta específicos para caminhoneiros
-- =====================================================

-- Adicionar novos valores ao enum alert_type
ALTER TYPE public.alert_type ADD VALUE IF NOT EXISTS 'balanca';
ALTER TYPE public.alert_type ADD VALUE IF NOT EXISTS 'restricao_circulacao';
ALTER TYPE public.alert_type ADD VALUE IF NOT EXISTS 'posto_apoio';

-- =====================================================
-- Tabela para conquistas e gamificação
-- =====================================================

CREATE TABLE public.user_achievements (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  achievement_type TEXT NOT NULL,
  achievement_name TEXT NOT NULL,
  description TEXT,
  total_km NUMERIC DEFAULT 0,
  alerts_contributed INTEGER DEFAULT 0,
  alerts_confirmed INTEGER DEFAULT 0,
  unlocked_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, achievement_type)
);

-- Índices
CREATE INDEX idx_user_achievements_user_id ON public.user_achievements(user_id);

-- Habilitar RLS
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança
CREATE POLICY "Users can view own achievements"
  ON public.user_achievements
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own achievements"
  ON public.user_achievements
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own achievements"
  ON public.user_achievements
  FOR UPDATE
  USING (auth.uid() = user_id);

-- =====================================================
-- Adicionar campos de estatísticas ao perfil
-- =====================================================

ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS total_km_driven NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_trips INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS driver_level TEXT DEFAULT 'iniciante',
ADD COLUMN IF NOT EXISTS xp_points INTEGER DEFAULT 0;