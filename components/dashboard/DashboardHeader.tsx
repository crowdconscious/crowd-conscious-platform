import React from 'react';
import { Badge } from '@/components/ui/badge';
interface DashboardHeaderProps {
  engagement: {
    level: string;
    color: string;
  };
  currentTier: string;
}
const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  engagement,
  currentTier
}) => {
  return <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
      <div>
        <h2 className="text-2xl font-bold text-white">Your Impact Dashboard</h2>
        <p className="text-gray-300">Track your sustainability journey and community engagement</p>
      </div>
      <div className="flex items-center space-x-2">
        <Badge className={`${engagement.color} text-white capitalize`}>
          {engagement.level}
        </Badge>
        
      </div>
    </div>;
};
export default DashboardHeader;