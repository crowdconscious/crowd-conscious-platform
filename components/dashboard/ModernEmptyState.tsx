import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Users, ArrowRight, Sparkles } from 'lucide-react';

interface ModernEmptyStateProps {
  title: string;
  description: string;
  actionText: string;
  onAction: () => void;
  icon?: React.ComponentType<any>;
}

const ModernEmptyState: React.FC<ModernEmptyStateProps> = ({
  title,
  description,
  actionText,
  onAction,
  icon: Icon = Users
}) => {
  return (
    <Card className="backdrop-blur-md bg-white/5 border border-white/10 shadow-lg animate-fade-in">
      <CardContent className="p-8 text-center">
        <div className="space-y-6">
          {/* Icon with animated background */}
          <div className="relative mx-auto w-20 h-20">
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/20 to-accent/20 animate-pulse" />
            <div className="absolute inset-2 rounded-full backdrop-blur-sm bg-white/5 flex items-center justify-center">
              <Icon className="w-8 h-8 text-primary" />
            </div>
            <Sparkles className="absolute -top-1 -right-1 w-5 h-5 text-primary animate-pulse" />
          </div>
          
          {/* Content */}
          <div className="space-y-3">
            <h3 className="text-xl font-heading font-medium text-foreground">
              {title}
            </h3>
            <p className="text-muted-foreground/70 max-w-md mx-auto leading-relaxed">
              {description}
            </p>
          </div>
          
          {/* Action button */}
          <Button
            onClick={onAction}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2 rounded-lg font-medium transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg group"
          >
            <span>{actionText}</span>
            <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform" />
          </Button>
          
          {/* Subtle decoration */}
          <div className="flex justify-center space-x-1 pt-2">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="w-1 h-1 rounded-full bg-primary/30"
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ModernEmptyState;