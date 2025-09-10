
import React, { useState } from 'react';
import { Send, Building, Users, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useCertifiedBusinesses, useSubmitFeedback } from '@/hooks/useFeedback';
import { Button } from '@/components/ui/button';

const FeedbackForm = () => {
  const { user } = useAuth();
  const [feedbackType, setFeedbackType] = useState<'brand' | 'suggestion'>('brand');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState('');
  const {
    data: certifiedBusinesses = [],
    isLoading: loadingBusinesses
  } = useCertifiedBusinesses();
  const submitFeedbackMutation = useSubmitFeedback();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert('Please sign in to submit feedback');
      return;
    }
    
    if (!message.trim()) {
      alert('Please enter your feedback message');
      return;
    }

    // For brand feedback, require rating and selected brand
    if (feedbackType === 'brand') {
      if (rating === 0) {
        alert('Please select a rating');
        return;
      }
      if (!selectedBrand) {
        alert('Please select a brand');
        return;
      }
    }

    // For suggestions, require selected brand but no rating
    if (feedbackType === 'suggestion' && !selectedBrand) {
      alert('Please select a certified business for your suggestion');
      return;
    }

    await submitFeedbackMutation.mutateAsync({
      feedback_type: feedbackType,
      business_id: selectedBrand,
      rating: feedbackType === 'brand' ? rating : null,
      message: message.trim()
    });

    // Reset form
    setSelectedBrand('');
    setRating(0);
    setMessage('');
  };

  return (
    <div className="lg:col-span-2">
      <div className="bg-card rounded-xl shadow-lg p-6 border border-border">
        <h3 className="text-xl font-bold text-foreground mb-6">Submit Feedback</h3>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Feedback Type Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-muted-foreground">
              What would you like to provide feedback on?
            </label>
            <div className="flex space-x-4">
              <button 
                type="button" 
                onClick={() => setFeedbackType('brand')} 
                className={`flex items-center space-x-2 px-4 py-3 rounded-lg border transition-colors ${
                  feedbackType === 'brand' 
                    ? 'border-primary bg-primary/10 text-primary' 
                    : 'border-border hover:bg-muted'
                }`}
              >
                <Building size={18} />
                <span>Certified Brand</span>
              </button>
              <button 
                type="button" 
                onClick={() => setFeedbackType('suggestion')} 
                className={`flex items-center space-x-2 px-4 py-3 rounded-lg border transition-colors ${
                  feedbackType === 'suggestion' 
                    ? 'border-primary bg-primary/10 text-primary' 
                    : 'border-border hover:bg-muted'
                }`}
              >
                <Users size={18} />
                <span className="font-semibold">Community Suggestions</span>
              </button>
            </div>
          </div>

          {/* Brand Selection (required for both types) */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-muted-foreground">
              {feedbackType === 'suggestion' ? 'Select Business for Suggestion' : 'Select Brand'}
            </label>
            {loadingBusinesses ? (
              <div className="flex items-center space-x-2 text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading certified brands...</span>
              </div>
            ) : (
              <select 
                value={selectedBrand} 
                onChange={(e) => setSelectedBrand(e.target.value)} 
                required
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
              >
                <option value="">
                  {feedbackType === 'suggestion' 
                    ? 'Choose a business to suggest actions for...' 
                    : 'Choose a certified brand...'}
                </option>
                {certifiedBusinesses.map(business => (
                  <option key={business.id} value={business.id}>
                    {business.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Rating (only for brand feedback) */}
          {feedbackType === 'brand' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-muted-foreground">
                Overall Rating
              </label>
              <div className="flex items-center space-x-3">
                <div className="flex space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`w-6 h-6 ${
                        star <= rating ? 'text-yellow-400' : 'text-gray-300'
                      } hover:text-yellow-400 transition-colors`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {rating > 0 ? `${rating} star${rating > 1 ? 's' : ''}` : 'Select rating'}
                </span>
              </div>
            </div>
          )}

          {/* Message */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-muted-foreground">
              {feedbackType === 'suggestion' 
                ? 'Your Suggestion' 
                : 'Your Feedback'}
            </label>
            <textarea 
              value={message} 
              onChange={(e) => setMessage(e.target.value)} 
              rows={4} 
              placeholder={
                feedbackType === 'suggestion'
                  ? 'Suggest actions, events, or initiatives this business could take to improve their sustainability impact...'
                  : 'Share your thoughts, suggestions, or experiences...'
              }
              required 
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none bg-background text-foreground" 
            />
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={submitFeedbackMutation.isPending || !user} 
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 px-4 rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 flex items-center justify-center space-x-2 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitFeedbackMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send size={18} />
            )}
            <span>
              {submitFeedbackMutation.isPending 
                ? 'Submitting...' 
                : feedbackType === 'suggestion' 
                  ? 'Submit Suggestion' 
                  : 'Submit Feedback'}
            </span>
          </button>

          {!user && (
            <p className="text-sm text-gray-600 text-center">
              Please sign in to submit feedback
            </p>
          )}
        </form>
      </div>
    </div>
  );
};

export default FeedbackForm;
