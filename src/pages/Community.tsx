import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import FeedList from '@/components/Community/FeedList';
import ConversationList from '@/components/Community/ConversationList';
import ChatView from '@/components/Community/ChatView';
import { useConversations, Conversation } from '@/hooks/useConversations';
import { useVehicleSpeed } from '@/hooks/useVehicleSpeed';
import { toast } from '@/hooks/use-toast';

const Community: React.FC = () => {
  const navigate = useNavigate();
  const { isStopped } = useVehicleSpeed();
  const { startConversation } = useConversations();
  const [activeChat, setActiveChat] = useState<Conversation | null>(null);
  const [tab, setTab] = useState('feed');

  const handleStartChat = async (userId: string) => {
    if (!isStopped) {
      toast({ title: 'Pare o veículo para iniciar um chat', variant: 'destructive' });
      return;
    }
    const convId = await startConversation(userId);
    if (convId) {
      setActiveChat({
        id: convId,
        other_user_id: userId,
        other_user_name: 'Motorista',
        last_message_at: new Date().toISOString(),
      });
      setTab('chat');
    }
  };

  if (activeChat) {
    return (
      <div className="h-screen flex flex-col bg-background">
        <ChatView
          conversation={activeChat}
          isStopped={isStopped}
          onBack={() => setActiveChat(null)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background safe-area-top">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-lg font-bold font-display text-foreground">Rede da Estrada</h1>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="flex flex-col flex-1">
        <TabsList className="mx-4 mt-4">
          <TabsTrigger value="feed" className="flex-1 gap-2">
            <Users className="h-4 w-4" />
            Feed
          </TabsTrigger>
          <TabsTrigger value="chat" className="flex-1 gap-2">
            <MessageCircle className="h-4 w-4" />
            Chat
          </TabsTrigger>
        </TabsList>

        <TabsContent value="feed" className="p-4 flex-1">
          <FeedList onStartChat={handleStartChat} />
        </TabsContent>

        <TabsContent value="chat" className="p-4 flex-1">
          <ConversationList isStopped={isStopped} onSelectConversation={setActiveChat} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Community;
