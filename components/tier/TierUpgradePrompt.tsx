
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Crown, ArrowRight } from 'lucide-react';
import { UserTier } from '@/types/tier';
import { useNavigate } from 'react-router-dom';

interface TierUpgradePromptProps {
  currentTier: UserTier;
  featureBlocked: string;
  className?: string;
}

const TierUpgradePrompt: React.FC<TierUpgradePromptProps> = ({
  currentTier,
  featureBlocked,
  className
}) => {
  const navigate = useNavigate();

  const getUpgradeMessage = () => {
    if (currentTier === 'free') {
      return {
        title: "Upgrade to Pro",
        description: `${featureBlocked} is limited on the Free plan. Upgrade to Pro for higher limits and more features.`,
        buttonText: "Upgrade to Pro",
        targetTier: "Pro"
      };
    } else if (currentTier === 'pro') {
      return {
        title: "Upgrade to Premium",
        description: `You've reached your Pro plan limit for ${featureBlocked}. Upgrade to Premium for unlimited access.`,
        buttonText: "Upgrade to Premium",
        targetTier: "Premium"
      };
    }
    return null;
  };

  const upgradeInfo = getUpgradeMessage();
  if (!upgradeInfo) return null;

  return (
    <Card className={`bg-gradient-to-r from-teal-900/20 to-cyan-900/20 border-teal-400/30 ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-teal-300">
          <Crown size={20} />
          <span>{upgradeInfo.title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-300 mb-4">{upgradeInfo.description}</p>
        <Button
          onClick={() => navigate('/register')}
          className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white"
        >
          {upgradeInfo.buttonText}
          <ArrowRight size={16} className="ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
};

export default TierUpgradePrompt;
