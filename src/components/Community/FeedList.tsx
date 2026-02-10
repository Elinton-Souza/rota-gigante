import React from 'react';
import { Loader2 } from 'lucide-react';
import FeedPost from './FeedPost';
import CreatePostDialog from './CreatePostDialog';
import { useFeed } from '@/hooks/useFeed';

interface FeedListProps {
  onStartChat: (userId: string) => void;
}

const FeedList: React.FC<FeedListProps> = ({ onStartChat }) => {
  const { posts, isLoading, createPost, toggleLike, deletePost } = useFeed();

  return (
    <div className="space-y-4">
      <CreatePostDialog
        onSubmit={(content, category) => createPost.mutate({ content, category })}
        isPending={createPost.isPending}
      />

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p className="text-sm">Nenhuma publicação ainda.</p>
          <p className="text-xs mt-1">Seja o primeiro a compartilhar!</p>
        </div>
      ) : (
        posts.map((post) => (
          <FeedPost
            key={post.id}
            post={post}
            onLike={(id, liked) => toggleLike.mutate({ postId: id, liked })}
            onDelete={(id) => deletePost.mutate(id)}
            onChat={onStartChat}
          />
        ))
      )}
    </div>
  );
};

export default FeedList;
