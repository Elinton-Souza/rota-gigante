-- Criar tabela perfil_veiculo
CREATE TABLE public.perfil_veiculo (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nome_veiculo text,
  altura float,
  largura float,
  comprimento float,
  peso float,
  numero_eixos integer DEFAULT 2,
  tipo_carga text DEFAULT 'comum',
  consumo_combustivel float,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.perfil_veiculo ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança
CREATE POLICY "Usuários podem ver seus veículos"
  ON public.perfil_veiculo FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar veículos"
  ON public.perfil_veiculo FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar seus veículos"
  ON public.perfil_veiculo FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar seus veículos"
  ON public.perfil_veiculo FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_perfil_veiculo_updated_at
  BEFORE UPDATE ON public.perfil_veiculo
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();