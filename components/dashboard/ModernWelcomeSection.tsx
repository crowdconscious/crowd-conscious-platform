import React from 'react';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { Sparkles } from 'lucide-react';

interface ModernWelcomeSectionProps {
  engagement: {
    level: string;
    color: string;
    description: string;
  };
  impactScore: number;
}

const ModernWelcomeSection: React.FC<ModernWelcomeSectionProps> = ({
  engagement,
  impactScore
}) => {
  const { user } = useAuth();
  const userName = user?.email?.split('@')[0] || 'there';

  return (
    <div className="relative overflow-hidden rounded-3xl backdrop-blur-md bg-white/5 border border-white/10 p-8 mb-8 animate-fade-in">
      {/* Background gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-accent/10 rounded-3xl" />
      
      {/* Content */}
      <div className="relative z-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-8 h-8 text-primary animate-pulse" />
              <h1 className="text-3xl md:text-4xl font-heading font-semibold text-foreground leading-tight">
                Welcome back, {userName}!
              </h1>
            </div>
            <p className="text-lg text-muted-foreground/70 max-w-2xl leading-relaxed">
              {engagement.description}
            </p>
          </div>
          
          {/* Status indicators */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
            <Badge 
              className={`${engagement.color} text-white px-4 py-2 text-sm font-medium capitalize`}
            >
              {engagement.level}
            </Badge>
            <div className="text-sm text-muted-foreground">
              Impact Score: <span className="font-semibold text-primary">{impactScore}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModernWelcomeSection;