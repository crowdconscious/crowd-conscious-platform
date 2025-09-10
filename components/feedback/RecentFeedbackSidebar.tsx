
import React, { useState } from 'react';
import { MessageSquare, Loader2, User } from 'lucide-react';
import { useRecentFeedback } from '@/hooks/useFeedback';
import { formatDistanceToNow } from 'date-fns';
import StarRating from './StarRating';
import Comments from '../Comments';

const RecentFeedbackSidebar = () => {
  const { data: recentFeedback = [], isLoading: loadingFeedback } = useRecentFeedback();
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});

  const getTimeSince = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { addSuffix: true });
    } catch {
      return 'some time ago';
    }
  };

  const toggleComments = (feedbackId: string) => {
    setOpenComments(prev => ({
      ...prev,
      [feedbackId]: !prev[feedbackId]
    }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-6 border border-green-200">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
          <MessageSquare className="w-5 h-5 text-green-600 mr-2" />
          Recent Feedback & Suggestions
        </h3>
        
        {loadingFeedback ? (
          <div className="flex items-center justify-center py-8 text-gray-500">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
            Loading feedback...
          </div>
        ) : recentFeedback.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>No feedback yet. Be the first to share your thoughts!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recentFeedback.slice(0, 5).map(feedback => (
              <div key={feedback.id} className="border border-gray-100 rounded-lg p-4">
                <div className="flex items-start space-x-3 mb-2">
                  <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center flex-shrink-0">
                    {feedback.user_avatar_url ? (
                      <img 
                        src={feedback.user_avatar_url} 
                        alt={feedback.user_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User size={16} className="text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        feedback.feedback_type === 'brand' 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'bg-purple-100 text-purple-700'
                      }`}>
                        {feedback.feedback_type === 'brand' ? 'Brand Feedback' : 'Community Suggestion'}
                      </span>
                      {feedback.feedback_type === 'brand' && <StarRating rating={feedback.rating} />}
                    </div>
                    <div className="font-medium text-gray-800 text-sm">
                      {feedback.business_name}
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-700 text-sm mb-3">{feedback.message}</p>
                
                <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                  <span>by {feedback.user_name}</span>
                  <span>{getTimeSince(feedback.created_at)}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => toggleComments(feedback.id)}
                    className="text-xs text-green-600 hover:text-green-700 font-medium flex items-center space-x-1"
                  >
                    <MessageSquare size={12} />
                    <span>Comments</span>
                  </button>
                </div>

                <Comments 
                  contentType="feedback"
                  contentId={feedback.id}
                  isOpen={openComments[feedback.id] || false}
                  onClose={() => toggleComments(feedback.id)}
                />
              </div>
            ))}
          </div>
        )}

        <button className="w-full mt-4 text-green-600 hover:text-green-700 text-sm font-medium py-2 border border-green-200 rounded-lg hover:bg-green-50 transition-colors">
          View All Feedback & Suggestions
        </button>
      </div>
    </div>
  );
};

export default RecentFeedbackSidebar;
