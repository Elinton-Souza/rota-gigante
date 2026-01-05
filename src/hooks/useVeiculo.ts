import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface Veiculo {
  id: string;
  user_id: string;
  nome_veiculo: string | null;
  altura: number | null;
  largura: number | null;
  comprimento: number | null;
  peso: number | null;
  numero_eixos: number | null;
  tipo_carga: string | null;
  consumo_combustivel: number | null;
  ativo: boolean;
  created_at: string | null;
  updated_at: string | null;
}

export interface VeiculoInput {
  nome_veiculo?: string | null;
  altura?: number | null;
  largura?: number | null;
  comprimento?: number | null;
  peso?: number | null;
  numero_eixos?: number | null;
  tipo_carga?: string | null;
  consumo_combustivel?: number | null;
}

export function useVeiculo() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Buscar todos os veículos do usuário
  const { data: veiculos = [], isLoading } = useQuery({
    queryKey: ['veiculos', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('perfil_veiculo')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching veiculos:', error);
        throw error;
      }

      return data as Veiculo[];
    },
    enabled: !!user?.id,
  });

  // Veículo ativo
  const veiculoAtivo = veiculos.find(v => v.ativo) || null;

  // Criar novo veículo
  const createVeiculo = useMutation({
    mutationFn: async (data: VeiculoInput) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      // Se é o primeiro veículo, marcar como ativo
      const isFirst = veiculos.length === 0;

      // Supabase gera o id automaticamente (gen_random_uuid())
      const { data: newVeiculo, error } = await supabase
        .from('perfil_veiculo')
        .insert({
          user_id: user.id,
          nome_veiculo: data.nome_veiculo,
          altura: data.altura,
          largura: data.largura,
          comprimento: data.comprimento,
          peso: data.peso,
          tipo_carga: data.tipo_carga,
          numero_eixos: data.numero_eixos,
          consumo_combustivel: data.consumo_combustivel,
          ativo: isFirst,
        } as any)
        .select()
        .single();

      if (error) throw error;
      return newVeiculo;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veiculos', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['perfil_veiculo', user?.id] });
      toast.success('Veículo adicionado!');
    },
    onError: (error) => {
      console.error('Error creating veiculo:', error);
      toast.error('Erro ao adicionar veículo');
    },
  });

  // Atualizar veículo existente
  const updateVeiculo = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: VeiculoInput }) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      const { error } = await supabase
        .from('perfil_veiculo')
        .update(data)
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veiculos', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['perfil_veiculo', user?.id] });
      toast.success('Veículo atualizado!');
    },
    onError: (error) => {
      console.error('Error updating veiculo:', error);
      toast.error('Erro ao atualizar veículo');
    },
  });

  // Definir veículo ativo
  const setVeiculoAtivo = useMutation({
    mutationFn: async (veiculoId: string) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      // Primeiro, desativar todos
      await supabase
        .from('perfil_veiculo')
        .update({ ativo: false })
        .eq('user_id', user.id);

      // Depois, ativar o selecionado
      const { error } = await supabase
        .from('perfil_veiculo')
        .update({ ativo: true })
        .eq('id', veiculoId)
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veiculos', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['perfil_veiculo', user?.id] });
      toast.success('Veículo selecionado!');
    },
    onError: (error) => {
      console.error('Error setting veiculo ativo:', error);
      toast.error('Erro ao selecionar veículo');
    },
  });

  // Deletar veículo
  const deleteVeiculo = useMutation({
    mutationFn: async (veiculoId: string) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      const { error } = await supabase
        .from('perfil_veiculo')
        .delete()
        .eq('id', veiculoId)
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veiculos', user?.id] });
      queryClient.invalidateQueries({ queryKey: ['perfil_veiculo', user?.id] });
      toast.success('Veículo removido!');
    },
    onError: (error) => {
      console.error('Error deleting veiculo:', error);
      toast.error('Erro ao remover veículo');
    },
  });

  return {
    veiculos,
    veiculoAtivo,
    isLoading,
    createVeiculo: createVeiculo.mutate,
    updateVeiculo: updateVeiculo.mutate,
    setVeiculoAtivo: setVeiculoAtivo.mutate,
    deleteVeiculo: deleteVeiculo.mutate,
    isCreating: createVeiculo.isPending,
    isUpdating: updateVeiculo.isPending,
    isDeleting: deleteVeiculo.isPending,
  };
}
