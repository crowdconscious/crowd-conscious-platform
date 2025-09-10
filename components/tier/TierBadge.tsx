
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Crown, Users, Building } from 'lucide-react';
import { UserTier } from '@/types/tier';

interface TierBadgeProps {
  tier: UserTier;
  className?: string;
}

const TierBadge: React.FC<TierBadgeProps> = ({ tier, className }) => {
  const getTierConfig = (tier: UserTier) => {
    switch (tier) {
      case 'free':
        return {
          label: 'Free',
          icon: Users,
          variant: 'secondary' as const,
          className: 'bg-gray-600 text-gray-100'
        };
      case 'pro':
        return {
          label: 'Pro',
          icon: Crown,
          variant: 'default' as const,
          className: 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white'
        };
      case 'premium':
        return {
          label: 'Premium',
          icon: Building,
          variant: 'default' as const,
          className: 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
        };
    }
  };

  const config = getTierConfig(tier);
  const Icon = config.icon;

  return (
    <Badge 
      variant={config.variant}
      className={`${config.className} ${className}`}
    >
      <Icon size={12} className="mr-1" />
      {config.label}
    </Badge>
  );
};

export default TierBadge;
