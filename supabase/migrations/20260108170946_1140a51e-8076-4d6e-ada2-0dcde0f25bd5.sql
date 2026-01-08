-- Recriar view com SECURITY INVOKER (padrão seguro)
DROP VIEW IF EXISTS public.public_alerts;

CREATE VIEW public.public_alerts 
WITH (security_invoker = true)
AS
SELECT 
  id,
  alert_type,
  latitude,
  longitude,
  description,
  confirmations,
  is_active,
  expires_at,
  created_at
FROM public.alerts
WHERE is_active = true;

-- Conceder acesso de leitura para usuários autenticados
GRANT SELECT ON public.public_alerts TO authenticated;