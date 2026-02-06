// Hook para gerenciar o Diário de Bordo Digital (Lei 13.103/2015)
import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

// Lei 13.103/2015 - Limites legais
export const DRIVING_LIMITS = {
  MAX_CONTINUOUS_DRIVING_MINUTES: 330, // 5h30 máximo contínuo
  MANDATORY_BREAK_MINUTES: 30, // 30min pausa obrigatória
  MAX_DAILY_DRIVING_HOURS: 10, // 10h máximo por dia
  MIN_DAILY_REST_HOURS: 11, // 11h descanso mínimo
  WARNING_BEFORE_LIMIT_MINUTES: 15, // Avisar 15min antes
};

interface DrivingLog {
  id: string;
  user_id: string;
  start_time: string;
  end_time: string | null;
  distance_km: number;
  break_minutes: number;
  log_type: 'driving' | 'break' | 'rest';
  notes: string | null;
  created_at: string;
}

interface DrivingStats {
  continuousDrivingMinutes: number;
  dailyDrivingMinutes: number;
  dailyBreakMinutes: number;
  lastBreakTime: Date | null;
  isDriving: boolean;
  currentLogId: string | null;
}

export const useDrivingLog = () => {
  const { user } = useAuth();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [stats, setStats] = useState<DrivingStats>({
    continuousDrivingMinutes: 0,
    dailyDrivingMinutes: 0,
    dailyBreakMinutes: 0,
    lastBreakTime: null,
    isDriving: false,
    currentLogId: null,
  });

  // Fetch today's logs
  const { data: todayLogs, refetch: refetchLogs } = useQuery({
    queryKey: ['driving-logs-today', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data, error } = await supabase
        .from('driving_log')
        .select('*')
        .eq('user_id', user.id)
        .gte('start_time', today.toISOString())
        .order('start_time', { ascending: false });

      if (error) throw error;
      return (data || []) as DrivingLog[];
    },
    enabled: !!user?.id,
  });

  // Calculate stats from logs
  useEffect(() => {
    if (!todayLogs) return;

    const now = new Date();
    let continuousDriving = 0;
    let dailyDriving = 0;
    let dailyBreaks = 0;
    let lastBreak: Date | null = null;
    let currentLog: DrivingLog | null = null;

    // Find active driving log (no end_time)
    currentLog = todayLogs.find(log => !log.end_time && log.log_type === 'driving') || null;

    // Calculate totals
    for (const log of todayLogs) {
      const start = new Date(log.start_time);
      const end = log.end_time ? new Date(log.end_time) : now;
      const durationMinutes = Math.floor((end.getTime() - start.getTime()) / 60000);

      if (log.log_type === 'driving') {
        dailyDriving += durationMinutes;
        if (!log.end_time) {
          // Currently driving - calculate continuous
          continuousDriving = durationMinutes;
        }
      } else if (log.log_type === 'break') {
        dailyBreaks += durationMinutes;
        if (!lastBreak || start > lastBreak) {
          lastBreak = start;
        }
      }
    }

    setStats({
      continuousDrivingMinutes: continuousDriving,
      dailyDrivingMinutes: dailyDriving,
      dailyBreakMinutes: dailyBreaks,
      lastBreakTime: lastBreak,
      isDriving: !!currentLog,
      currentLogId: currentLog?.id || null,
    });
  }, [todayLogs]);

  // Timer to update continuous driving time
  useEffect(() => {
    if (stats.isDriving) {
      timerRef.current = setInterval(() => {
        setStats(prev => ({
          ...prev,
          continuousDrivingMinutes: prev.continuousDrivingMinutes + 1,
          dailyDrivingMinutes: prev.dailyDrivingMinutes + 1,
        }));
      }, 60000); // Every minute

      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [stats.isDriving]);

  // Check for warnings
  useEffect(() => {
    if (!stats.isDriving) return;

    const timeUntilMandatoryBreak = DRIVING_LIMITS.MAX_CONTINUOUS_DRIVING_MINUTES - stats.continuousDrivingMinutes;
    
    if (timeUntilMandatoryBreak === DRIVING_LIMITS.WARNING_BEFORE_LIMIT_MINUTES) {
      toast.warning(`⏱️ ${timeUntilMandatoryBreak} minutos para pausa obrigatória!`, {
        duration: 10000,
      });
    }

    if (timeUntilMandatoryBreak <= 0) {
      toast.error('🛑 Tempo máximo de direção contínua atingido! Pare para descansar (Lei 13.103).', {
        duration: 0,
      });
    }

    const dailyHours = stats.dailyDrivingMinutes / 60;
    if (dailyHours >= DRIVING_LIMITS.MAX_DAILY_DRIVING_HOURS) {
      toast.error('🛑 Limite diário de 10 horas de direção atingido!', {
        duration: 0,
      });
    }
  }, [stats.continuousDrivingMinutes, stats.dailyDrivingMinutes, stats.isDriving]);

  // Start driving
  const startDrivingMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      const { data, error } = await supabase
        .from('driving_log')
        .insert({
          user_id: user.id,
          log_type: 'driving',
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      refetchLogs();
      toast.success('🚛 Jornada iniciada! Boa viagem!');
    },
    onError: (error) => {
      console.error('Error starting driving:', error);
      toast.error('Erro ao iniciar jornada');
    },
  });

  // Stop driving
  const stopDrivingMutation = useMutation({
    mutationFn: async () => {
      if (!stats.currentLogId) throw new Error('Nenhuma jornada ativa');

      const { error } = await supabase
        .from('driving_log')
        .update({ end_time: new Date().toISOString() })
        .eq('id', stats.currentLogId);

      if (error) throw error;
    },
    onSuccess: () => {
      refetchLogs();
      toast.info('Jornada pausada');
    },
    onError: (error) => {
      console.error('Error stopping driving:', error);
      toast.error('Erro ao pausar jornada');
    },
  });

  // Register break
  const registerBreakMutation = useMutation({
    mutationFn: async (breakMinutes: number) => {
      if (!user?.id) throw new Error('Usuário não autenticado');

      // First stop current driving if active
      if (stats.currentLogId) {
        await supabase
          .from('driving_log')
          .update({ end_time: new Date().toISOString() })
          .eq('id', stats.currentLogId);
      }

      // Create break log
      const now = new Date();
      const endTime = new Date(now.getTime() + breakMinutes * 60000);

      const { data, error } = await supabase
        .from('driving_log')
        .insert({
          user_id: user.id,
          log_type: 'break',
          break_minutes: breakMinutes,
          end_time: endTime.toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, breakMinutes) => {
      refetchLogs();
      toast.success(`☕ Pausa de ${breakMinutes} minutos registrada`);
    },
    onError: (error) => {
      console.error('Error registering break:', error);
      toast.error('Erro ao registrar pausa');
    },
  });

  // Start driving
  const startDriving = useCallback(() => {
    if (stats.isDriving) {
      toast.info('Jornada já está ativa');
      return;
    }
    startDrivingMutation.mutate();
  }, [stats.isDriving, startDrivingMutation]);

  // Stop driving
  const stopDriving = useCallback(() => {
    if (!stats.isDriving) {
      toast.info('Nenhuma jornada ativa');
      return;
    }
    stopDrivingMutation.mutate();
  }, [stats.isDriving, stopDrivingMutation]);

  // Register break
  const registerBreak = useCallback((minutes: number = DRIVING_LIMITS.MANDATORY_BREAK_MINUTES) => {
    registerBreakMutation.mutate(minutes);
  }, [registerBreakMutation]);

  // Calculate remaining time
  const remainingContinuousMinutes = Math.max(
    0, 
    DRIVING_LIMITS.MAX_CONTINUOUS_DRIVING_MINUTES - stats.continuousDrivingMinutes
  );
  
  const remainingDailyMinutes = Math.max(
    0,
    DRIVING_LIMITS.MAX_DAILY_DRIVING_HOURS * 60 - stats.dailyDrivingMinutes
  );

  const continuousProgress = (stats.continuousDrivingMinutes / DRIVING_LIMITS.MAX_CONTINUOUS_DRIVING_MINUTES) * 100;
  const dailyProgress = (stats.dailyDrivingMinutes / (DRIVING_LIMITS.MAX_DAILY_DRIVING_HOURS * 60)) * 100;

  return {
    // State
    isDriving: stats.isDriving,
    continuousDrivingMinutes: stats.continuousDrivingMinutes,
    dailyDrivingMinutes: stats.dailyDrivingMinutes,
    dailyBreakMinutes: stats.dailyBreakMinutes,
    lastBreakTime: stats.lastBreakTime,
    
    // Calculated values
    remainingContinuousMinutes,
    remainingDailyMinutes,
    continuousProgress,
    dailyProgress,
    
    // Actions
    startDriving,
    stopDriving,
    registerBreak,
    
    // Loading states
    isStarting: startDrivingMutation.isPending,
    isStopping: stopDrivingMutation.isPending,
    isRegistering: registerBreakMutation.isPending,
    
    // Logs
    todayLogs,
    refetchLogs,
  };
};
