import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronRight, Zap, Plus } from 'lucide-react';

interface QuickAction {
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  action: string;
  impact: string;
}

interface ModernQuickActionsProps {
  quickActions: QuickAction[];
  onQuickAction?: (action: string) => void;
}

const ModernQuickActions: React.FC<ModernQuickActionsProps> = ({
  quickActions,
  onQuickAction
}) => {
  const [showAll, setShowAll] = useState(false);
  
  // Show top 3 actions initially
  const primaryActions = quickActions.slice(0, 3);
  const secondaryActions = quickActions.slice(3);

  return (
    <Card className="backdrop-blur-md bg-white/5 border border-white/10 shadow-lg animate-stagger-2">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center text-foreground">
          <Zap className="w-5 h-5 mr-2 text-primary animate-pulse" />
          Recommended Actions
        </CardTitle>
        <p className="text-sm text-muted-foreground/70">
          Quick ways to boost your community impact
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Primary Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {primaryActions.map((action, index) => (
            <button
              key={index}
              onClick={() => onQuickAction?.(action.action)}
              className="group p-6 rounded-xl backdrop-blur-sm bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg text-left"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-lg ${action.color} bg-opacity-20 group-hover:bg-opacity-30 transition-all duration-300`}>
                    <action.icon className="w-6 h-6 text-white" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                    {action.title}
                  </h3>
                  <p className="text-sm text-muted-foreground/70 leading-relaxed">
                    {action.description}
                  </p>
                  <p className="text-xs text-primary font-medium">
                    {action.impact}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* View All Toggle */}
        {secondaryActions.length > 0 && (
          <div className="flex justify-center pt-2">
            <Button
              variant="ghost"
              onClick={() => setShowAll(!showAll)}
              className="backdrop-blur-md bg-white/5 border border-white/10 hover:bg-white/10 text-foreground"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              {showAll ? 'Show Less' : `View All ${quickActions.length} Actions`}
            </Button>
          </div>
        )}

        {/* Secondary Actions (Collapsible) */}
        {showAll && secondaryActions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 animate-fade-in">
            {secondaryActions.map((action, index) => (
              <button
                key={index + 3}
                onClick={() => onQuickAction?.(action.action)}
                className="group flex items-center p-4 rounded-lg backdrop-blur-sm bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-200 text-left"
              >
                <div className={`p-2 rounded-lg ${action.color} bg-opacity-20 mr-3 flex-shrink-0`}>
                  <action.icon className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-foreground text-sm group-hover:text-primary transition-colors">
                    {action.title}
                  </h4>
                  <p className="text-xs text-muted-foreground/70 truncate">
                    {action.description}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors flex-shrink-0" />
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ModernQuickActions;