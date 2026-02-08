// Hook para gerenciar perfil do usuário e dados do veículo
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { getUserFriendlyError } from '@/lib/errorUtils';
import type { Tables, TablesUpdate } from '@/integrations/supabase/types';

type Profile = Tables<'profiles'>;
type ProfileUpdate = TablesUpdate<'profiles'>;

export const useProfile = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      return data as Profile;
    },
    enabled: !!user?.id,
  });

  // Query para perfil_veiculo ATIVO (onde os dados do caminhão são salvos)
  const { data: veiculo, isLoading: isVeiculoLoading } = useQuery({
    queryKey: ['perfil_veiculo', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('perfil_veiculo')
        .select('altura, largura, comprimento, peso, numero_eixos, consumo_combustivel, tipo_carga')
        .eq('user_id', user.id)
        .eq('ativo', true)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const updateProfile = useMutation({
    mutationFn: async (updates: ProfileUpdate) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] });
      toast.success('Perfil atualizado com sucesso!');
    },
    onError: (error: unknown) => {
      toast.error(getUserFriendlyError(error));
    },
  });

  // Verifica dados de perfil_veiculo (não profiles)
  const isVehicleConfigured = !!(
    veiculo?.altura &&
    veiculo?.largura &&
    veiculo?.comprimento &&
    veiculo?.peso &&
    veiculo?.numero_eixos
  );

  return {
    profile,
    veiculo,
    isLoading: isLoading || isVeiculoLoading,
    error,
    updateProfile: updateProfile.mutate,
    isUpdating: updateProfile.isPending,
    isVehicleConfigured,
  };
};
