-- Remover tabela existente
DROP TABLE IF EXISTS public.perfil_veiculo;

-- Criar com id = user_id (simplificado)
CREATE TABLE public.perfil_veiculo (
  id uuid PRIMARY KEY,
  altura double precision,
  largura double precision,
  comprimento double precision,
  peso double precision,
  numero_eixos integer DEFAULT 2,
  tipo_carga text DEFAULT 'comum',
  nome_veiculo text,
  consumo_combustivel double precision,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- RLS para proteger os dados
ALTER TABLE public.perfil_veiculo ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver seu perfil"
  ON public.perfil_veiculo FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Usuários podem inserir seu perfil"
  ON public.perfil_veiculo FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Usuários podem atualizar seu perfil"
  ON public.perfil_veiculo FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Usuários podem deletar seu perfil"
  ON public.perfil_veiculo FOR DELETE
  USING (auth.uid() = id);

-- Trigger para updated_at
CREATE TRIGGER update_perfil_veiculo_updated_at
  BEFORE UPDATE ON public.perfil_veiculo
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();