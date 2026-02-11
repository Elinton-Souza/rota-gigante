import React from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, Coffee, Clock, Timer, TrendingUp, BedDouble } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useDrivingLog, DRIVING_LIMITS } from '@/hooks/useDrivingLog';
import { useNavigate } from 'react-router-dom';

const formatMinutes = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}min`;
  }
  return `${mins}min`;
};

interface DrivingStatusCardProps {
  compact?: boolean;
}

const DrivingStatusCard: React.FC<DrivingStatusCardProps> = ({ compact = false }) => {
  const navigate = useNavigate();
  const {
    isDriving,
    continuousDrivingMinutes,
    dailyDrivingMinutes,
    remainingContinuousMinutes,
    remainingDailyMinutes,
    continuousProgress,
    dailyProgress,
    startDriving,
    stopDriving,
    registerBreak,
    isStarting,
    isStopping,
    isRegistering,
  } = useDrivingLog();

  const isOverContinuous = continuousProgress >= 100;
  const isNearContinuous = continuousProgress >= 80;
  const isOverDaily = dailyProgress >= 100;
  const isNearDaily = dailyProgress >= 80;

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-card rounded-xl p-3 shadow-md border border-border"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className={`h-3 w-3 rounded-full ${isDriving ? 'bg-success animate-pulse' : 'bg-muted'}`} />
            <span className="text-sm font-medium">
              {isDriving ? 'Em Jornada' : 'Parado'}
            </span>
          </div>
          
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Timer className="h-4 w-4" />
            <span>{formatMinutes(continuousDrivingMinutes)}</span>
          </div>

          <Button
            variant={isDriving ? 'secondary' : 'default'}
            size="sm"
            onClick={isDriving ? stopDriving : startDriving}
            disabled={isStarting || isStopping}
          >
            {isDriving ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl p-5 shadow-lg border border-border"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`h-4 w-4 rounded-full ${isDriving ? 'bg-success animate-pulse' : 'bg-muted'}`} />
          <div>
            <h3 className="font-bold text-foreground">Diário de Bordo</h3>
            <p className="text-xs text-muted-foreground">Lei 13.103/2015</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">
            {isDriving ? 'Em Jornada' : 'Parado'}
          </span>
        </div>
      </div>

      {/* Continuous Driving */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium">Direção Contínua</span>
          <span className={`text-sm font-bold ${isOverContinuous ? 'text-destructive' : isNearContinuous ? 'text-warning' : 'text-foreground'}`}>
            {formatMinutes(continuousDrivingMinutes)} / 5h30
          </span>
        </div>
        <Progress 
          value={Math.min(continuousProgress, 100)} 
          className={`h-2 ${isOverContinuous ? '[&>div]:bg-destructive' : isNearContinuous ? '[&>div]:bg-warning' : ''}`}
        />
        <p className="text-xs text-muted-foreground mt-1">
          {isOverContinuous 
            ? '⚠️ Pausa obrigatória necessária!'
            : `Restam ${formatMinutes(remainingContinuousMinutes)} até pausa obrigatória`
          }
        </p>
      </div>

      {/* Daily Driving */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium">Jornada Diária</span>
          <span className={`text-sm font-bold ${isOverDaily ? 'text-destructive' : isNearDaily ? 'text-warning' : 'text-foreground'}`}>
            {formatMinutes(dailyDrivingMinutes)} / 10h
          </span>
        </div>
        <Progress 
          value={Math.min(dailyProgress, 100)} 
          className={`h-2 ${isOverDaily ? '[&>div]:bg-destructive' : isNearDaily ? '[&>div]:bg-warning' : ''}`}
        />
        <p className="text-xs text-muted-foreground mt-1">
          {isOverDaily 
            ? '⚠️ Limite diário atingido!'
            : `Restam ${formatMinutes(remainingDailyMinutes)} de direção hoje`
          }
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          variant={isDriving ? 'secondary' : 'default'}
          className="flex-1"
          onClick={isDriving ? stopDriving : startDriving}
          disabled={isStarting || isStopping}
        >
          {isDriving ? (
            <>
              <Pause className="h-4 w-4 mr-2" />
              Pausar
            </>
          ) : (
            <>
              <Play className="h-4 w-4 mr-2" />
              Iniciar
            </>
          )}
        </Button>
        
        <Button
          variant="outline"
          onClick={() => registerBreak(DRIVING_LIMITS.MANDATORY_BREAK_MINUTES)}
          disabled={isRegistering}
        >
          <Coffee className="h-4 w-4 mr-2" />
          Pausa 30min
        </Button>
      </div>

      {/* Rest Mode Button */}
      {!isDriving && (
        <Button
          variant="outline"
          className="w-full mt-3 border-sky-200 text-sky-700 hover:bg-sky-50"
          onClick={() => navigate('/rest-mode')}
        >
          <BedDouble className="h-4 w-4 mr-2" />
          Ativar Modo Descanso
        </Button>
      )}

      {/* Info Footer */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <TrendingUp className="h-3 w-3" />
          <span>Registros salvos automaticamente para fiscalização</span>
        </div>
      </div>
    </motion.div>
  );
};

export default DrivingStatusCard;
