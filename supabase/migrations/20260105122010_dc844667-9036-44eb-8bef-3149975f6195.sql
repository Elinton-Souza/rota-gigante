-- Primeiro, adicionar novas colunas à tabela perfil_veiculo
ALTER TABLE public.perfil_veiculo 
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS ativo boolean DEFAULT false;

-- Migrar dados existentes: copiar id para user_id e marcar como ativo
UPDATE public.perfil_veiculo 
SET user_id = id, ativo = true 
WHERE user_id IS NULL;

-- Tornar user_id obrigatório após migração
ALTER TABLE public.perfil_veiculo 
  ALTER COLUMN user_id SET NOT NULL;

-- Criar índice para buscar veículos por usuário
CREATE INDEX IF NOT EXISTS idx_perfil_veiculo_user_id ON public.perfil_veiculo(user_id);

-- Criar índice para buscar veículo ativo
CREATE INDEX IF NOT EXISTS idx_perfil_veiculo_ativo ON public.perfil_veiculo(user_id, ativo) WHERE ativo = true;

-- Remover políticas antigas
DROP POLICY IF EXISTS "Usuários podem ver seu perfil" ON public.perfil_veiculo;
DROP POLICY IF EXISTS "Usuários podem inserir seu perfil" ON public.perfil_veiculo;
DROP POLICY IF EXISTS "Usuários podem atualizar seu perfil" ON public.perfil_veiculo;
DROP POLICY IF EXISTS "Usuários podem deletar seu perfil" ON public.perfil_veiculo;

-- Criar novas políticas baseadas em user_id
CREATE POLICY "Usuários podem ver seus veículos" 
ON public.perfil_veiculo 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar veículos" 
ON public.perfil_veiculo 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar seus veículos" 
ON public.perfil_veiculo 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar seus veículos" 
ON public.perfil_veiculo 
FOR DELETE 
USING (auth.uid() = user_id);