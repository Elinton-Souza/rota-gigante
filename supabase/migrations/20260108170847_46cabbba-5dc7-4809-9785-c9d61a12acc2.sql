-- Criar view pública para alertas (sem expor user_id)
CREATE OR REPLACE VIEW public.public_alerts AS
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