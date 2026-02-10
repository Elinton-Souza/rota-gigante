import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export type FeedCategory = 'oferta_frete' | 'aviso' | 'dica' | 'pergunta';

export interface FeedPost {
  id: string;
  user_id: string;
  author_name: string;
  category: FeedCategory;
  content: string;
  likes_count: number;
  user_has_liked: boolean;
  created_at: string;
}

export const useFeed = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ['feed_posts'],
    queryFn: async (): Promise<FeedPost[]> => {
      const { data: postsData, error } = await supabase
        .from('feed_posts')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      // Get author names
      const userIds = [...new Set((postsData || []).map((p: any) => p.user_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', userIds);

      const profileMap = new Map((profiles || []).map((p: any) => [p.id, p.full_name]));

      // Get user's likes
      let userLikes = new Set<string>();
      if (user) {
        const { data: likes } = await supabase
          .from('feed_likes')
          .select('post_id')
          .eq('user_id', user.id);
        userLikes = new Set((likes || []).map((l: any) => l.post_id));
      }

      return (postsData || []).map((p: any) => ({
        id: p.id,
        user_id: p.user_id,
        author_name: profileMap.get(p.user_id) || 'Motorista Anônimo',
        category: p.category as FeedCategory,
        content: p.content,
        likes_count: p.likes_count,
        user_has_liked: userLikes.has(p.id),
        created_at: p.created_at,
      }));
    },
    enabled: !!user,
  });

  const createPost = useMutation({
    mutationFn: async ({ content, category }: { content: string; category: FeedCategory }) => {
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase.from('feed_posts').insert({
        user_id: user.id,
        content,
        category,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed_posts'] });
      toast({ title: 'Post publicado!' });
    },
    onError: () => {
      toast({ title: 'Erro ao publicar', variant: 'destructive' });
    },
  });

  const toggleLike = useMutation({
    mutationFn: async ({ postId, liked }: { postId: string; liked: boolean }) => {
      if (!user) throw new Error('Not authenticated');
      if (liked) {
        await supabase.from('feed_likes').delete().eq('post_id', postId).eq('user_id', user.id);
      } else {
        await supabase.from('feed_likes').insert({ post_id: postId, user_id: user.id });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed_posts'] });
    },
  });

  const deletePost = useMutation({
    mutationFn: async (postId: string) => {
      const { error } = await supabase.from('feed_posts').delete().eq('id', postId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feed_posts'] });
      toast({ title: 'Post removido' });
    },
  });

  return { posts, isLoading, createPost, toggleLike, deletePost };
};
