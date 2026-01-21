import React from 'react';
import { motion } from 'framer-motion';
import { Gauge } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SpeedometerProps {
  currentSpeed: number;
  speedLimit?: number;
  className?: string;
}

const Speedometer: React.FC<SpeedometerProps> = ({
  currentSpeed,
  speedLimit,
  className,
}) => {
  const isOverLimit = speedLimit ? currentSpeed > speedLimit : false;
  const isNearLimit = speedLimit ? currentSpeed > speedLimit * 0.9 && currentSpeed <= speedLimit : false;

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        "flex items-center gap-3 p-3 rounded-2xl backdrop-blur-md shadow-lg",
        isOverLimit 
          ? "bg-destructive/90 text-destructive-foreground" 
          : isNearLimit 
            ? "bg-warning/90 text-warning-foreground" 
            : "bg-card/90 text-foreground",
        className
      )}
    >
      {/* Speed Display */}
      <div className="flex flex-col items-center min-w-[72px]">
        <div className="flex items-baseline gap-1">
          <span className={cn(
            "text-3xl font-bold tabular-nums leading-none",
            isOverLimit && "animate-pulse"
          )}>
            {Math.round(currentSpeed)}
          </span>
          <span className="text-xs font-medium opacity-80">km/h</span>
        </div>
        <span className="text-[10px] uppercase tracking-wider opacity-60 mt-1">
          Velocidade
        </span>
      </div>

      {/* Speed Limit Indicator */}
      {speedLimit && (
        <div className={cn(
          "flex flex-col items-center justify-center h-14 w-14 rounded-full border-[3px]",
          isOverLimit 
            ? "border-destructive-foreground bg-destructive-foreground/20" 
            : "border-foreground/30 bg-background/30"
        )}>
          <span className={cn(
            "text-lg font-bold tabular-nums leading-none",
            isOverLimit && "text-destructive-foreground"
          )}>
            {speedLimit}
          </span>
          <span className="text-[8px] uppercase opacity-80">max</span>
        </div>
      )}

      {/* No limit indicator */}
      {!speedLimit && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Gauge className="h-4 w-4" />
        </div>
      )}
    </motion.div>
  );
};

export default Speedometer;
