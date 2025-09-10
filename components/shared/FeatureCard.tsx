import { ReactNode } from 'react';

interface FeatureCardProps {
  icon: ReactNode;
  title: string;
  description: string;
  badge?: string;
  badgeColor?: string;
}

export default function FeatureCard({ icon, title, description, badge, badgeColor }: FeatureCardProps) {
  return (
    <div className="text-center p-6 bg-card rounded-xl border hover-lift card-hover glass-effect-primary">
      <div className="flex items-center justify-between mb-4">
        <div className="text-primary text-4xl">
          {icon}
        </div>
        {badge && (
          <span className={`badge ${badgeColor || 'badge-primary'}`}>
            {badge}
          </span>
        )}
      </div>
      <h3 className="text-lg font-semibold text-high-contrast mb-2">{title}</h3>
      <p className="text-medium-contrast text-sm">{description}</p>
    </div>
  );
}
