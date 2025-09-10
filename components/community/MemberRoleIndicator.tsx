import React from 'react';
import { Crown, Star, Circle, Dot, Building } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface MemberRoleIndicatorProps {
  role: 'founder' | 'moderator' | 'admin' | 'member' | 'brand_partner';
  className?: string;
  showLabel?: boolean;
}

const roleConfig = {
  founder: {
    icon: Crown,
    label: 'Founder',
    className: 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white',
    iconClassName: 'h-3 w-3'
  },
  moderator: {
    icon: Star,
    label: 'Core Member',
    className: 'bg-gradient-to-r from-blue-500 to-purple-600 text-white',
    iconClassName: 'h-3 w-3'
  },
  admin: {
    icon: Star,
    label: 'Core Member',
    className: 'bg-gradient-to-r from-blue-500 to-purple-600 text-white',
    iconClassName: 'h-3 w-3'
  },
  member: {
    icon: Circle,
    label: 'Active Member',
    className: 'bg-gradient-to-r from-green-500 to-emerald-600 text-white',
    iconClassName: 'h-3 w-3'
  },
  brand_partner: {
    icon: Building,
    label: 'Brand Partner',
    className: 'bg-gradient-to-r from-purple-500 to-pink-600 text-white',
    iconClassName: 'h-3 w-3'
  }
};

const MemberRoleIndicator: React.FC<MemberRoleIndicatorProps> = ({
  role,
  className = '',
  showLabel = true
}) => {
  const config = roleConfig[role] || roleConfig.member;
  const Icon = config.icon;

  return (
    <Badge
      variant="secondary"
      className={`${config.className} ${className} flex items-center gap-1 px-2 py-1`}
    >
      <Icon className={config.iconClassName} />
      {showLabel && <span className="text-xs font-medium">{config.label}</span>}
    </Badge>
  );
};

export default MemberRoleIndicator;