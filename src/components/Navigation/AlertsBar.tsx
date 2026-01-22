import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import AlertMarker, { getAlertLabel } from './AlertMarker';
import AlertVoteButtons from './AlertVoteButtons';
import type { NearbyAlert } from '@/hooks/useNearbyAlerts';
import { useAlertVotes } from '@/hooks/useAlertVotes';
import { cn } from '@/lib/utils';
import type { ExtendedAlertType } from '@/types/alerts';

interface AlertsBarProps {
  alerts: NearbyAlert[];
  maxAlerts?: number;
  className?: string;
  onRefresh?: () => void;
}

const AlertsBar: React.FC<AlertsBarProps> = ({ 
  alerts, 
  maxAlerts = 5,
  className,
  onRefresh 
}) => {
  const displayAlerts = alerts.slice(0, maxAlerts);
  const { userVotes, isVoting, fetchUserVotes, submitVote } = useAlertVotes({
    onVoteSuccess: onRefresh,
  });

  // Fetch user votes when alerts change
  useEffect(() => {
    const alertIds = displayAlerts.map(a => a.id);
    if (alertIds.length > 0) {
      fetchUserVotes(alertIds);
    }
  }, [displayAlerts, fetchUserVotes]);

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
              <AlertMarker type={alert.alert_type as ExtendedAlertType} size="sm" showBackground={false} />
              <div className="flex flex-col">
                <span className="text-xs font-medium text-foreground">
                  {getAlertLabel(alert.alert_type as ExtendedAlertType)}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {formatDistance(alert.distance)}
                </span>
              </div>
              <AlertVoteButtons
                alertId={alert.id}
                confirmations={alert.confirmations}
                userVote={userVotes[alert.id]}
                isVoting={isVoting}
                onVote={submitVote}
                size="sm"
              />
            </motion.div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
};

export default AlertsBar;
