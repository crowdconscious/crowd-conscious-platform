
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronRight, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SwipeableAction {
  label: string;
  action: () => void;
  variant?: 'default' | 'destructive';
  icon?: React.ComponentType<{ size?: number }>;
}

interface SwipeableActionCardProps {
  title: string;
  subtitle?: string;
  actions: SwipeableAction[];
  onTap?: () => void;
  className?: string;
  children?: React.ReactNode;
}

const SwipeableActionCard: React.FC<SwipeableActionCardProps> = ({
  title,
  subtitle,
  actions,
  onTap,
  className,
  children
}) => {
  const [showActions, setShowActions] = useState(false);

  return (
    <Card className={cn(
      "bg-gray-800 border-gray-700 overflow-hidden touch-manipulation",
      className
    )}>
      <CardContent className="p-0">
        <div 
          className="p-4 cursor-pointer active:bg-gray-750 transition-colors"
          onClick={onTap}
        >
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-medium truncate">{title}</h3>
              {subtitle && (
                <p className="text-gray-400 text-sm mt-1 truncate">{subtitle}</p>
              )}
              {children}
            </div>
            <div className="flex items-center space-x-2 ml-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowActions(!showActions);
                }}
                className="p-2"
              >
                <MoreHorizontal size={16} />
              </Button>
              {onTap && <ChevronRight size={16} className="text-gray-400" />}
            </div>
          </div>
        </div>
        
        {showActions && (
          <div className="border-t border-gray-700 bg-gray-750">
            <div className="flex flex-wrap gap-2 p-3">
              {actions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={index}
                    variant={action.variant || "outline"}
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      action.action();
                      setShowActions(false);
                    }}
                    className="flex-1 min-w-0"
                  >
                    {Icon && <Icon size={14} />}
                    <span className="truncate ml-1">{action.label}</span>
                  </Button>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SwipeableActionCard;
