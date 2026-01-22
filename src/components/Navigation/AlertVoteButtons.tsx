import React from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertVoteButtonsProps {
  alertId: string;
  confirmations: number;
  userVote?: 'confirm' | 'deny';
  isVoting: boolean;
  onVote: (alertId: string, voteType: 'confirm' | 'deny') => void;
  size?: 'sm' | 'md';
}

const AlertVoteButtons: React.FC<AlertVoteButtonsProps> = ({
  alertId,
  confirmations,
  userVote,
  isVoting,
  onVote,
  size = 'sm',
}) => {
  const iconSize = size === 'sm' ? 14 : 18;
  
  return (
    <div className="flex items-center gap-1">
      <button
        onClick={(e) => {
          e.stopPropagation();
          onVote(alertId, 'confirm');
        }}
        disabled={isVoting}
        className={cn(
          'flex items-center justify-center rounded-full transition-colors',
          size === 'sm' ? 'w-6 h-6' : 'w-8 h-8',
          userVote === 'confirm'
            ? 'bg-accent text-accent-foreground'
            : 'bg-muted hover:bg-accent/20 text-muted-foreground hover:text-accent-foreground',
          isVoting && 'opacity-50 cursor-not-allowed'
        )}
        aria-label="Confirmar alerta"
      >
        <ThumbsUp size={iconSize} />
      </button>
      
      <span className={cn(
        'font-medium min-w-[20px] text-center',
        size === 'sm' ? 'text-xs' : 'text-sm',
        confirmations > 0 ? 'text-accent-foreground' : 'text-muted-foreground'
      )}>
        {confirmations}
      </span>
      
      <button
        onClick={(e) => {
          e.stopPropagation();
          onVote(alertId, 'deny');
        }}
        disabled={isVoting}
        className={cn(
          'flex items-center justify-center rounded-full transition-colors',
          size === 'sm' ? 'w-6 h-6' : 'w-8 h-8',
          userVote === 'deny'
            ? 'bg-destructive text-destructive-foreground'
            : 'bg-muted hover:bg-destructive/20 text-muted-foreground hover:text-destructive',
          isVoting && 'opacity-50 cursor-not-allowed'
        )}
        aria-label="Negar alerta"
      >
        <ThumbsDown size={iconSize} />
      </button>
    </div>
  );
};

export default AlertVoteButtons;
