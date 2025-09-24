import React from 'react';

interface PollsSectionProps {
  isPremiumUser?: boolean;
  [key: string]: any;
}

const PollsSection: React.FC<PollsSectionProps> = () => {
  return <div className="text-gray-500 text-center py-8">Polls Section - Coming soon</div>;
};

export default PollsSection;