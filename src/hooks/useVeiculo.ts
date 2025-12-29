import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Veiculo {
  id: string;
  nome_veiculo: string | null;
  altura: number | null;
  largura: number | null;
  comprimento: number | null;
  peso: number | null;
  numero_eixos: number | null;
  tipo_carga: string | null;
  consumo_combustivel: number | null;
  created_at: string | null;
  updated_at: string | null;
}

interface VeiculoInput {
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
  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (user) {
      fetchVeiculo();
    } else {
      setVeiculo(null);
      setIsLoading(false);
    }
  }, [user]);

  const fetchVeiculo = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('perfil_veiculo')
        .select('*')
        .maybeSingle(); // RLS filtra automaticamente pelo usuário

      if (error) {
        console.error('Error fetching veiculo:', error);
        toast.error('Erro ao carregar dados do veículo');
        return;
      }

      setVeiculo(data);
    } catch (err) {
      console.error('Failed to fetch veiculo:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const saveVeiculo = async (data: VeiculoInput) => {
    if (!user) {
      toast.error('Usuário não autenticado');
      return;
    }

    setIsUpdating(true);

    try {
      const { error } = await supabase
        .from('perfil_veiculo')
        .upsert({ id: user.id, ...data });

      if (error) throw error;

      setVeiculo({ id: user.id, ...data, created_at: veiculo?.created_at ?? new Date().toISOString(), updated_at: new Date().toISOString() } as Veiculo);
      toast.success('Perfil do veículo salvo!');
    } catch (err) {
      console.error('Failed to save veiculo:', err);
      toast.error('Erro ao salvar veículo');
    } finally {
      setIsUpdating(false);
    }
  };

  const deleteVeiculo = async () => {
    if (!user || !veiculo) return;

    try {
      const { error } = await supabase
        .from('perfil_veiculo')
        .delete()
        .eq('id', user.id);

      if (error) throw error;

      setVeiculo(null);
      toast.success('Veículo removido');
    } catch (err) {
      console.error('Failed to delete veiculo:', err);
      toast.error('Erro ao remover veículo');
    }
  };

  return {
    veiculo,
    isLoading,
    isUpdating,
    saveVeiculo,
    deleteVeiculo,
    refetch: fetchVeiculo,
  };
}
