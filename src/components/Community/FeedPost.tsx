import React from 'react';
import { Heart, Trash2, MessageCircle, Package, AlertTriangle, Lightbulb, HelpCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FeedPost as FeedPostType, FeedCategory } from '@/hooks/useFeed';
import { useAuth } from '@/contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import DOMPurify from 'dompurify';

const categoryConfig: Record<FeedCategory, { label: string; icon: React.ReactNode; color: string }> = {
  oferta_frete: { label: 'Oferta de Frete', icon: <Package className="h-3 w-3" />, color: 'bg-success/20 text-success border-success/30' },
  aviso: { label: 'Aviso', icon: <AlertTriangle className="h-3 w-3" />, color: 'bg-warning/20 text-warning border-warning/30' },
  dica: { label: 'Dica', icon: <Lightbulb className="h-3 w-3" />, color: 'bg-info/20 text-info border-info/30' },
  pergunta: { label: 'Pergunta', icon: <HelpCircle className="h-3 w-3" />, color: 'bg-primary/20 text-primary border-primary/30' },
};

interface FeedPostProps {
  post: FeedPostType;
  onLike: (postId: string, liked: boolean) => void;
  onDelete: (postId: string) => void;
  onChat: (userId: string) => void;
}

const FeedPost: React.FC<FeedPostProps> = ({ post, onLike, onDelete, onChat }) => {
  const { user } = useAuth();
  const cat = categoryConfig[post.category];
  const isOwn = user?.id === post.user_id;

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
              {post.author_name.charAt(0).toUpperCase()}
            </div>
            <div>
              <button
                onClick={() => !isOwn && onChat(post.user_id)}
                className={`text-sm font-semibold text-foreground ${!isOwn ? 'hover:underline cursor-pointer' : ''}`}
                disabled={isOwn}
              >
                {post.author_name}
              </button>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: ptBR })}
              </p>
            </div>
          </div>
          <Badge variant="outline" className={`text-xs ${cat.color}`}>
            {cat.icon}
            <span className="ml-1">{cat.label}</span>
          </Badge>
        </div>

        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
          {DOMPurify.sanitize(post.content)}
        </p>

        <div className="flex items-center gap-2 pt-1">
          <Button
            variant="ghost"
            size="sm"
            className={`gap-1.5 ${post.user_has_liked ? 'text-destructive' : 'text-muted-foreground'}`}
            onClick={() => onLike(post.id, post.user_has_liked)}
          >
            <Heart className={`h-4 w-4 ${post.user_has_liked ? 'fill-current' : ''}`} />
            <span className="text-xs">{post.likes_count}</span>
          </Button>

          {!isOwn && (
            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground" onClick={() => onChat(post.user_id)}>
              <MessageCircle className="h-4 w-4" />
              <span className="text-xs">Chat</span>
            </Button>
          )}

          {isOwn && (
            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground ml-auto" onClick={() => onDelete(post.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default FeedPost;
