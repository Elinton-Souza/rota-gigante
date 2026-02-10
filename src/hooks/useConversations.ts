import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface Conversation {
  id: string;
  other_user_id: string;
  other_user_name: string;
  last_message_at: string;
}

export const useConversations = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ['conversations'],
    queryFn: async (): Promise<Conversation[]> => {
      if (!user) return [];

      const { data, error } = await supabase
        .from('conversations')
        .select('*')
        .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
        .order('last_message_at', { ascending: false });

      if (error) throw error;

      const otherIds = (data || []).map((c: any) =>
        c.participant_1 === user.id ? c.participant_2 : c.participant_1
      );

      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', otherIds);

      const profileMap = new Map((profiles || []).map((p: any) => [p.id, p.full_name]));

      return (data || []).map((c: any) => {
        const otherId = c.participant_1 === user.id ? c.participant_2 : c.participant_1;
        return {
          id: c.id,
          other_user_id: otherId,
          other_user_name: profileMap.get(otherId) || 'Motorista',
          last_message_at: c.last_message_at,
        };
      });
    },
    enabled: !!user,
  });

  const startConversation = async (otherUserId: string): Promise<string | null> => {
    if (!user) return null;
    const { data, error } = await supabase.rpc('find_or_create_conversation', {
      other_user_id: otherUserId,
    });
    if (error) {
      console.error('Error creating conversation:', error);
      return null;
    }
    queryClient.invalidateQueries({ queryKey: ['conversations'] });
    return data as string;
  };

  return { conversations, isLoading, startConversation };
};
