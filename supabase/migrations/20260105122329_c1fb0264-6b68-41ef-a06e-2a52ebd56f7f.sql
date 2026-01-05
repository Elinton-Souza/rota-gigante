-- Primeiro, criar uma nova coluna para o novo ID
ALTER TABLE public.perfil_veiculo 
  ADD COLUMN IF NOT EXISTS new_id uuid DEFAULT gen_random_uuid();

-- Atualizar registros existentes com novo UUID
UPDATE public.perfil_veiculo 
SET new_id = gen_random_uuid() 
WHERE new_id IS NULL;

-- Remover a constraint de chave primária antiga
ALTER TABLE public.perfil_veiculo 
  DROP CONSTRAINT IF EXISTS perfil_veiculo_pkey;

-- Renomear coluna id antiga para old_id temporariamente
ALTER TABLE public.perfil_veiculo 
  RENAME COLUMN id TO old_id;

-- Renomear new_id para id
ALTER TABLE public.perfil_veiculo 
  RENAME COLUMN new_id TO id;

-- Adicionar nova chave primária
ALTER TABLE public.perfil_veiculo 
  ADD PRIMARY KEY (id);

-- Tornar id NOT NULL
ALTER TABLE public.perfil_veiculo 
  ALTER COLUMN id SET NOT NULL;

-- Remover coluna old_id
ALTER TABLE public.perfil_veiculo 
  DROP COLUMN old_id;