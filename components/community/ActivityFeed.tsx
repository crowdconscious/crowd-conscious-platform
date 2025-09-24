import React from 'react';

interface ActivityFeedProps {
  isPremiumUser?: boolean;
  [key: string]: any;
}

const ActivityFeed: React.FC<ActivityFeedProps> = () => {
  return <div className="text-gray-500 text-center py-8">Activity Feed - Coming soon</div>;
};

export default ActivityFeed;