
import React from 'react';
import { ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLikeStatus } from '@/hooks/useLikeStatus';

interface PostLikeButtonProps {
  postId: string;
  likesCount: number;
  onToggleLike: (postId: string) => void;
  disabled?: boolean;
}

const PostLikeButton: React.FC<PostLikeButtonProps> = ({
  postId,
  likesCount,
  onToggleLike,
  disabled = false
}) => {
  const { data: likeStatus } = useLikeStatus(postId);

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => onToggleLike(postId)}
      disabled={disabled}
      className={`flex items-center space-x-1 transition-colors p-0 h-auto ${
        likeStatus?.isLiked 
          ? 'text-green-600 hover:text-green-700' 
          : 'text-gray-500 hover:text-green-600'
      }`}
    >
      <ThumbsUp 
        size={14} 
        className={likeStatus?.isLiked ? 'fill-current' : ''} 
      />
      <span className="text-sm">{likesCount}</span>
    </Button>
  );
};

export default PostLikeButton;
