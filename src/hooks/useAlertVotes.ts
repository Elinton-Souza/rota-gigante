import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface UseAlertVotesOptions {
  onVoteSuccess?: () => void;
}

interface VoteRow {
  alert_id: string;
  vote_type: string;
}

export const useAlertVotes = ({ onVoteSuccess }: UseAlertVotesOptions = {}) => {
  const [userVotes, setUserVotes] = useState<Record<string, 'confirm' | 'deny'>>({});
  const [isVoting, setIsVoting] = useState(false);
  const { user } = useAuth();

  // Get the client with any typing to access alert_votes table
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const client = supabase as any;

  // Fetch user's existing votes for a set of alerts
  const fetchUserVotes = useCallback(async (alertIds: string[]) => {
    if (!user || alertIds.length === 0) return;

    try {
      const { data, error } = await client
        .from('alert_votes')
        .select('alert_id, vote_type')
        .eq('user_id', user.id)
        .in('alert_id', alertIds);

      if (error) throw error;

      const votesMap: Record<string, 'confirm' | 'deny'> = {};
      (data as VoteRow[])?.forEach((vote) => {
        votesMap[vote.alert_id] = vote.vote_type as 'confirm' | 'deny';
      });
      setUserVotes(votesMap);
    } catch (error) {
      console.error('Error fetching user votes:', error);
    }
  }, [user, client]);

  // Submit a vote (confirm or deny)
  const submitVote = useCallback(async (alertId: string, voteType: 'confirm' | 'deny') => {
    if (!user) {
      toast.error('Faça login para votar em alertas');
      return false;
    }

    setIsVoting(true);

    try {
      const existingVote = userVotes[alertId];

      if (existingVote === voteType) {
        // Remove vote if clicking same button
        const { error } = await client
          .from('alert_votes')
          .delete()
          .eq('alert_id', alertId)
          .eq('user_id', user.id);

        if (error) throw error;

        setUserVotes(prev => {
          const updated = { ...prev };
          delete updated[alertId];
          return updated;
        });

        toast.success('Voto removido');
      } else if (existingVote) {
        // Update existing vote
        const { error } = await client
          .from('alert_votes')
          .update({ vote_type: voteType })
          .eq('alert_id', alertId)
          .eq('user_id', user.id);

        if (error) throw error;

        setUserVotes(prev => ({ ...prev, [alertId]: voteType }));
        toast.success(voteType === 'confirm' ? 'Alerta confirmado!' : 'Marcado como inexistente');
      } else {
        // Create new vote
        const { error } = await client
          .from('alert_votes')
          .insert({
            alert_id: alertId,
            user_id: user.id,
            vote_type: voteType,
          });

        if (error) {
          if (error.message.includes('Cannot vote on your own alert')) {
            toast.error('Você não pode votar no seu próprio alerta');
            return false;
          }
          throw error;
        }

        setUserVotes(prev => ({ ...prev, [alertId]: voteType }));
        toast.success(voteType === 'confirm' ? 'Alerta confirmado!' : 'Marcado como inexistente');
      }

      onVoteSuccess?.();
      return true;
    } catch (error) {
      console.error('Error submitting vote:', error);
      toast.error('Erro ao registrar voto');
      return false;
    } finally {
      setIsVoting(false);
    }
  }, [user, userVotes, onVoteSuccess, client]);

  return {
    userVotes,
    isVoting,
    fetchUserVotes,
    submitVote,
  };
};
