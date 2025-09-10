
import React from 'react';
import { Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { CommunityPost } from '@/hooks/useCommunityPosts';
import PostActions from './PostActions';
import Comments from '../Comments';

interface PostCardProps {
  post: CommunityPost;
  onToggleLike: (postId: string) => void;
  openComments: string | null;
  onToggleComments: (postId: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({
  post,
  onToggleLike,
  openComments,
  onToggleComments
}) => {
  const getPostTypeColor = (type: string) => {
    switch (type) {
      case 'tip':
        return 'bg-blue-500 text-white';
      case 'question':
        return 'bg-purple-500 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  const getPostTypeIcon = (type: string) => {
    switch (type) {
      case 'tip':
        return '💡';
      case 'question':
        return '❓';
      default:
        return '💬';
    }
  };

  return (
    <div className="p-4 border border-gray-600 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors">
      <div className="flex items-start space-x-3">
        <div className="w-10 h-10 rounded-full overflow-hidden bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center">
          {post.profiles?.avatar_url ? (
            <img 
              src={post.profiles.avatar_url} 
              alt={post.profiles?.full_name || 'User'}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-white font-medium text-sm">
              {post.profiles?.full_name?.[0] || 'U'}
            </span>
          )}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-2">
            <span className="font-medium text-white">
              {post.profiles?.full_name || 'Anonymous User'}
            </span>
            <Badge className={getPostTypeColor(post.post_type)}>
              {getPostTypeIcon(post.post_type)} {post.post_type}
            </Badge>
            <div className="flex items-center text-gray-300 text-sm">
              <Clock size={12} className="mr-1" />
              {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
            </div>
          </div>
          
          <p className="text-gray-200 mb-3">{post.content}</p>
          
          <PostActions
            post={post}
            onToggleLike={onToggleLike}
            onToggleComments={onToggleComments}
          />

          <Comments
            contentType="post"
            contentId={post.id}
            isOpen={openComments === post.id}
            onClose={() => onToggleComments(post.id)}
          />
        </div>
      </div>
    </div>
  );
};

export default PostCard;
