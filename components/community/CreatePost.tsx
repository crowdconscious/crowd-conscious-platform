
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCommunityPosts } from '@/hooks/useCommunityPosts';

interface CreatePostProps {
  isPremiumUser: boolean;
}

const CreatePost: React.FC<CreatePostProps> = ({ isPremiumUser }) => {
  const [content, setContent] = useState('');
  const [postType, setPostType] = useState<'post' | 'tip' | 'question'>('post');
  const { createPost } = useCommunityPosts();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    createPost.mutate({ content: content.trim(), post_type: postType });
    setContent('');
  };

  if (!isPremiumUser) {
    return (
      <Card className="border-amber-200 bg-amber-50">
        <CardContent className="p-4">
          <p className="text-amber-800 text-sm">
            Upgrade to Pro to share your thoughts, tips, and questions with the community!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-green-200">
      <CardHeader>
        <CardTitle className="text-lg text-gray-800">Share with the Community</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-3">
            <Select value={postType} onValueChange={(value) => setPostType(value as any)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="post">Post</SelectItem>
                <SelectItem value="tip">Tip</SelectItem>
                <SelectItem value="question">Question</SelectItem>
              </SelectContent>
            </Select>
            
            <div className="flex-1">
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  postType === 'tip' 
                    ? "Share a sustainability tip..." 
                    : postType === 'question'
                    ? "Ask the community..."
                    : "What's on your mind?"
                }
                maxLength={280}
                className="resize-none"
                rows={3}
              />
              <div className="text-xs text-gray-500 mt-1">
                {content.length}/280 characters
              </div>
            </div>
          </div>

          <Button 
            type="submit" 
            disabled={!content.trim() || createPost.isPending}
            className="bg-green-600 hover:bg-green-700"
          >
            {createPost.isPending ? 'Posting...' : 'Share'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default CreatePost;
