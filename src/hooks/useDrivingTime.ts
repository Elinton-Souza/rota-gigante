import { useState, useEffect, useCallback } from 'react';
import { useProfile } from './useProfile';
import { toast } from 'sonner';

const MAX_DRIVING_MINUTES = 240; // 4 hours

export const useDrivingTime = () => {
  const { profile, updateProfile } = useProfile();
  const [isDriving, setIsDriving] = useState(false);
  const [drivingMinutes, setDrivingMinutes] = useState(0);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  // Initialize from profile
  useEffect(() => {
    if (profile) {
      setDrivingMinutes(profile.total_driving_minutes || 0);
      if (profile.driving_start_time) {
        setIsDriving(true);
        setLastUpdate(new Date(profile.driving_start_time));
      }
    }
  }, [profile]);

  // Track driving time
  useEffect(() => {
    if (!isDriving) return;

    const interval = setInterval(() => {
      setDrivingMinutes((prev) => {
        const newMinutes = prev + 1;
        
        // Alert at 3:45 (225 minutes)
        if (newMinutes === 225) {
          toast.warning('⚠️ 15 minutos para descanso obrigatório!', {
            duration: 10000,
          });
        }
        
        // Alert at 4 hours
        if (newMinutes === MAX_DRIVING_MINUTES) {
          toast.error('🛑 Tempo máximo de direção atingido! Pare para descansar.', {
            duration: 0, // Doesn't auto-dismiss
          });
        }

        return newMinutes;
      });
    }, 60000); // Every minute

    return () => clearInterval(interval);
  }, [isDriving]);

  const startDriving = useCallback(() => {
    const now = new Date();
    setIsDriving(true);
    setLastUpdate(now);
    updateProfile({
      driving_start_time: now.toISOString(),
    });
    toast.success('Navegação iniciada! Boa viagem!');
  }, [updateProfile]);

  const stopDriving = useCallback(() => {
    setIsDriving(false);
    updateProfile({
      driving_start_time: null,
      total_driving_minutes: drivingMinutes,
    });
    toast.info('Navegação pausada.');
  }, [updateProfile, drivingMinutes]);

  const resetDrivingTime = useCallback(() => {
    setDrivingMinutes(0);
    setIsDriving(false);
    updateProfile({
      driving_start_time: null,
      total_driving_minutes: 0,
    });
    toast.success('Tempo de direção resetado!');
  }, [updateProfile]);

  const remainingMinutes = Math.max(0, MAX_DRIVING_MINUTES - drivingMinutes);
  const progress = (drivingMinutes / MAX_DRIVING_MINUTES) * 100;
  const isOvertime = drivingMinutes >= MAX_DRIVING_MINUTES;

  return {
    isDriving,
    drivingMinutes,
    remainingMinutes,
    progress,
    isOvertime,
    startDriving,
    stopDriving,
    resetDrivingTime,
  };
};
