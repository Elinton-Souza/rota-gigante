import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Coffee, Truck, Calendar, FileText } from 'lucide-react';
import { useDrivingLog } from '@/hooks/useDrivingLog';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const DrivingLogHistory: React.FC = () => {
  const { todayLogs } = useDrivingLog();

  const getLogIcon = (logType: string) => {
    switch (logType) {
      case 'driving':
        return <Truck className="h-4 w-4" />;
      case 'break':
        return <Coffee className="h-4 w-4" />;
      case 'rest':
        return <Clock className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getLogLabel = (logType: string) => {
    switch (logType) {
      case 'driving':
        return 'Direção';
      case 'break':
        return 'Pausa';
      case 'rest':
        return 'Descanso';
      default:
        return logType;
    }
  };

  const getLogColor = (logType: string) => {
    switch (logType) {
      case 'driving':
        return 'bg-primary/10 text-primary border-primary/20';
      case 'break':
        return 'bg-warning/10 text-warning border-warning/20';
      case 'rest':
        return 'bg-success/10 text-success border-success/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const calculateDuration = (startTime: string, endTime: string | null): string => {
    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : new Date();
    const durationMinutes = Math.floor((end.getTime() - start.getTime()) / 60000);
    
    const hours = Math.floor(durationMinutes / 60);
    const mins = durationMinutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins}min`;
    }
    return `${mins}min`;
  };

  if (!todayLogs || todayLogs.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-card rounded-2xl p-6 text-center border border-border"
      >
        <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
        <h3 className="font-semibold text-foreground mb-1">Nenhum registro hoje</h3>
        <p className="text-sm text-muted-foreground">
          Inicie sua jornada para começar a registrar
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl p-5 border border-border"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <h3 className="font-bold text-foreground">Registros de Hoje</h3>
        </div>
        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
          {todayLogs.length} {todayLogs.length === 1 ? 'registro' : 'registros'}
        </span>
      </div>

      <div className="space-y-3">
        {todayLogs.map((log, index) => (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`flex items-center gap-3 p-3 rounded-xl border ${getLogColor(log.log_type)}`}
          >
            <div className="flex-shrink-0">
              {getLogIcon(log.log_type)}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium">{getLogLabel(log.log_type)}</span>
                {!log.end_time && (
                  <span className="text-xs bg-success/20 text-success px-2 py-0.5 rounded-full animate-pulse">
                    Em andamento
                  </span>
                )}
              </div>
              <p className="text-xs opacity-70">
                {format(new Date(log.start_time), 'HH:mm', { locale: ptBR })}
                {log.end_time && ` - ${format(new Date(log.end_time), 'HH:mm', { locale: ptBR })}`}
              </p>
            </div>
            
            <div className="text-right">
              <span className="font-mono text-sm font-medium">
                {calculateDuration(log.start_time, log.end_time)}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 border-t border-border">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <p className="text-xs text-muted-foreground">Total Direção</p>
            <p className="font-bold text-foreground">
              {calculateDuration(
                todayLogs[todayLogs.length - 1]?.start_time || new Date().toISOString(),
                null
              )}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Pausas</p>
            <p className="font-bold text-foreground">
              {todayLogs
                .filter(log => log.log_type === 'break')
                .reduce((acc, log) => acc + (log.break_minutes || 0), 0)}min
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default DrivingLogHistory;
