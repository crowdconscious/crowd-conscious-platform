
import React from 'react';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface UsageMeterProps {
  featureName: string;
  currentUsage: number;
  limit: number | null;
  label: string;
}

const UsageMeter: React.FC<UsageMeterProps> = ({
  featureName,
  currentUsage,
  limit,
  label
}) => {
  const percentage = limit ? Math.min((currentUsage / limit) * 100, 100) : 0;
  const isUnlimited = limit === null;
  const isNearLimit = limit && currentUsage >= limit * 0.8;
  const isAtLimit = limit && currentUsage >= limit;

  return (
    <Card className="bg-gray-900 border-gray-700">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-gray-300 flex justify-between items-center">
          <span>{label}</span>
          <span className={`text-xs ${isAtLimit ? 'text-red-400' : isNearLimit ? 'text-yellow-400' : 'text-gray-400'}`}>
            {isUnlimited ? `${currentUsage} used` : `${currentUsage}/${limit} used`}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {!isUnlimited && (
          <Progress 
            value={percentage} 
            className="h-2" 
            style={{
              '--progress-background': isAtLimit ? '#ef4444' : isNearLimit ? '#f59e0b' : '#10b981'
            } as React.CSSProperties}
          />
        )}
        {isUnlimited && (
          <div className="text-xs text-teal-400 font-medium">Unlimited</div>
        )}
      </CardContent>
    </Card>
  );
};

export default UsageMeter;
