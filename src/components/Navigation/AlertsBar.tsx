import React from 'react';
import { motion } from 'framer-motion';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import AlertMarker, { getAlertLabel } from './AlertMarker';
import type { NearbyAlert } from '@/hooks/useNearbyAlerts';
import { cn } from '@/lib/utils';

interface AlertsBarProps {
  alerts: NearbyAlert[];
  maxAlerts?: number;
  className?: string;
}

const AlertsBar: React.FC<AlertsBarProps> = ({ 
  alerts, 
  maxAlerts = 5,
  className 
}) => {
  const displayAlerts = alerts.slice(0, maxAlerts);

  const formatDistance = (meters: number): string => {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${Math.round(meters)} m`;
  };

  if (displayAlerts.length === 0) {
    return null;
  }

  return (
    <div className={cn('bg-card/90 backdrop-blur-sm border-b border-border', className)}>
      <ScrollArea className="w-full">
        <div className="flex gap-2 px-4 py-3">
          {displayAlerts.map((alert, index) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-2 bg-muted/70 rounded-full px-3 py-1.5 whitespace-nowrap"
            >
              <AlertMarker type={alert.alert_type} size="sm" showBackground={false} />
              <span className="text-xs font-medium text-foreground">
                {getAlertLabel(alert.alert_type)}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatDistance(alert.distance)}
              </span>
            </motion.div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
};

export default AlertsBar;
