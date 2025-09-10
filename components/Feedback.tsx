
import React from 'react';
import FeedbackHeader from './feedback/FeedbackHeader';
import FeedbackForm from './feedback/FeedbackForm';
import RecentFeedbackSidebar from './feedback/RecentFeedbackSidebar';

const Feedback = () => {
  return (
    <div className="space-y-6">
      <FeedbackHeader />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <FeedbackForm />
        <RecentFeedbackSidebar />
      </div>
    </div>
  );
};

export default Feedback;
