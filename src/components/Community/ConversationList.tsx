import React from 'react';
import { Loader2, MessageCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useConversations, Conversation } from '@/hooks/useConversations';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import ChatSafetyLock from './ChatSafetyLock';

interface ConversationListProps {
  isStopped: boolean;
  onSelectConversation: (conv: Conversation) => void;
}

const ConversationList: React.FC<ConversationListProps> = ({ isStopped, onSelectConversation }) => {
  const { conversations, isLoading } = useConversations();

  if (!isStopped) {
    return <ChatSafetyLock />;
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <MessageCircle className="h-10 w-10 mx-auto mb-3 opacity-40" />
        <p className="text-sm">Nenhuma conversa ainda.</p>
        <p className="text-xs mt-1">Toque no nome de um motorista no feed para iniciar.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {conversations.map((conv) => (
        <Card
          key={conv.id}
          className="cursor-pointer hover:bg-accent/50 transition-colors"
          onClick={() => onSelectConversation(conv)}
        >
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
              {conv.other_user_name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-foreground truncate">{conv.other_user_name}</p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(conv.last_message_at), { addSuffix: true, locale: ptBR })}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ConversationList;
