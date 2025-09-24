import React from 'react';

interface RewardTokenEconomyProps {
  communityId?: string;
  isManager?: boolean;
  [key: string]: any;
}

const RewardTokenEconomy: React.FC<RewardTokenEconomyProps> = () => {
  return <div className="text-gray-500 text-center py-8">Reward Token Economy - Coming soon</div>;
};

export default RewardTokenEconomy;
