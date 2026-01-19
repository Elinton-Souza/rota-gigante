import React from 'react';
import { Clock, MapPin, Navigation, Gauge } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useDrivingTime } from '@/hooks/useDrivingTime';

interface NavigationStatsProps {
  distanceRemaining: number; // in meters
  durationRemaining: number; // in seconds
  eta: Date | null;
  currentSpeed?: number; // in km/h
  destinationName?: string;
}

const NavigationStats: React.FC<NavigationStatsProps> = ({
  distanceRemaining,
  durationRemaining,
  eta,
  currentSpeed = 0,
  destinationName,
}) => {
  const { drivingMinutes, remainingMinutes, progress, isOvertime } = useDrivingTime();

  const formatDistance = (meters: number): string => {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${Math.round(meters)} m`;
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}min`;
    }
    return `${minutes} min`;
  };

  const formatETA = (date: Date | null): string => {
    if (!date) return '--:--';
    return date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDrivingTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins.toString().padStart(2, '0')}m`;
  };

  return (
    <div className="bg-card/95 backdrop-blur-sm border-t border-border">
      {/* Main Stats */}
      <div className="grid grid-cols-3 divide-x divide-border">
        {/* Duration */}
        <div className="py-4 px-3 text-center">
          <div className="flex items-center justify-center gap-1.5 text-muted-foreground mb-1">
            <Clock className="h-4 w-4" />
            <span className="text-xs">Tempo</span>
          </div>
          <p className="text-xl font-bold text-foreground">
            {formatDuration(durationRemaining)}
          </p>
        </div>

        {/* Distance */}
        <div className="py-4 px-3 text-center">
          <div className="flex items-center justify-center gap-1.5 text-muted-foreground mb-1">
            <Navigation className="h-4 w-4" />
            <span className="text-xs">Distância</span>
          </div>
          <p className="text-xl font-bold text-foreground">
            {formatDistance(distanceRemaining)}
          </p>
        </div>

        {/* ETA */}
        <div className="py-4 px-3 text-center">
          <div className="flex items-center justify-center gap-1.5 text-muted-foreground mb-1">
            <MapPin className="h-4 w-4" />
            <span className="text-xs">Chegada</span>
          </div>
          <p className="text-xl font-bold text-foreground">
            {formatETA(eta)}
          </p>
        </div>
      </div>

      {/* Speed Indicator (if available) */}
      {currentSpeed > 0 && (
        <div className="px-4 py-2 border-t border-border flex items-center justify-center gap-2 text-muted-foreground">
          <Gauge className="h-4 w-4" />
          <span className="text-sm">{currentSpeed} km/h</span>
        </div>
      )}

      {/* Legal Driving Time Bar */}
      <div className="px-4 py-3 border-t border-border">
        <div className="flex items-center justify-between mb-2">
          <span className={cn(
            "text-xs font-medium",
            isOvertime ? "text-destructive" : "text-muted-foreground"
          )}>
            {isOvertime 
              ? '⚠️ Descanso obrigatório!' 
              : `Tempo restante: ${formatDrivingTime(remainingMinutes)}`
            }
          </span>
          <span className="text-xs text-muted-foreground">
            {formatDrivingTime(drivingMinutes)} / 4h
          </span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className={cn(
              'h-full rounded-full transition-colors',
              isOvertime 
                ? 'bg-destructive' 
                : progress > 87.5 
                  ? 'bg-warning' 
                  : 'bg-success'
            )}
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Destination */}
      {destinationName && (
        <div className="px-4 py-2 border-t border-border bg-muted/30">
          <p className="text-xs text-muted-foreground text-center truncate">
            📍 {destinationName}
          </p>
        </div>
      )}
    </div>
  );
};

export default NavigationStats;
