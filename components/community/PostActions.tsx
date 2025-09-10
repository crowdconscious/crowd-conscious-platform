
import React from 'react';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CommunityPost } from '@/hooks/useCommunityPosts';
import PostLikeButton from './PostLikeButton';
import SocialShareButton from '../SocialShareButton';
import { createPostShareContent } from '@/utils/shareContent';

interface PostActionsProps {
  post: CommunityPost;
  onToggleLike: (postId: string) => void;
  onToggleComments: (postId: string) => void;
}

const PostActions: React.FC<PostActionsProps> = ({
  post,
  onToggleLike,
  onToggleComments
}) => {
  return (
    <div className="flex items-center space-x-4">
      <PostLikeButton
        postId={post.id}
        likesCount={post.likes_count}
        onToggleLike={onToggleLike}
      />
      
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onToggleComments(post.id)}
        className="flex items-center space-x-1 text-gray-300 hover:text-green-400 transition-colors p-0 h-auto"
      >
        <MessageCircle size={14} />
        <span className="text-sm">{post.replies_count}</span>
      </Button>
      
      <SocialShareButton
        content={createPostShareContent(post)}
        variant="ghost"
        size="sm"
        showLabel={false}
      />
    </div>
  );
};

export default PostActions;
