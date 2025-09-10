
import React, { useState } from 'react';
import { MessageCircle, Send, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useComments } from '@/hooks/useComments';
import { useAuth } from '@/contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';

interface CommentsProps {
  contentType: 'post' | 'poll' | 'event' | 'feedback';
  contentId: string;
  isOpen: boolean;
  onClose: () => void;
}

const Comments: React.FC<CommentsProps> = ({ contentType, contentId, isOpen, onClose }) => {
  const { user } = useAuth();
  const { comments, isLoading, addComment, isSubmitting } = useComments(contentType, contentId);
  const [newComment, setNewComment] = useState('');

  const handleSubmitComment = () => {
    if (!newComment.trim() || !user) return;
    addComment(newComment.trim());
    setNewComment('');
  };

  if (!isOpen) return null;

  return (
    <div className="mt-4 pt-4 border-t border-gray-600">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-medium text-white flex items-center">
          <MessageCircle size={16} className="mr-2" />
          Comments ({comments.length})
        </h4>
        <Button
          onClick={onClose}
          variant="ghost"
          size="sm"
          className="text-gray-400 hover:text-white"
        >
          ×
        </Button>
      </div>

      {/* Comments List */}
      <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
        {isLoading ? (
          <div className="text-center py-4">
            <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          </div>
        ) : comments.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex space-x-3">
              <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-r from-green-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
                {comment.profiles?.avatar_url ? (
                  <img 
                    src={comment.profiles.avatar_url} 
                    alt={comment.profiles.full_name || 'User'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User size={16} className="text-white" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-sm font-medium text-white">
                    {comment.profiles?.full_name || 'Anonymous User'}
                  </span>
                  <span className="text-xs text-gray-400">
                    {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                  </span>
                </div>
                <p className="text-sm text-gray-200">{comment.comment_text}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Comment */}
      {user && (
        <div className="space-y-2">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            rows={2}
            maxLength={500}
            className="text-sm bg-gray-700 border-gray-600 text-white placeholder-gray-400"
          />
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-400">
              {newComment.length}/500 characters
            </span>
            <Button
              onClick={handleSubmitComment}
              disabled={!newComment.trim() || isSubmitting}
              size="sm"
              className="bg-green-500 hover:bg-green-600"
            >
              <Send size={14} className="mr-1" />
              Comment
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Comments;
