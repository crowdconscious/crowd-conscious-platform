
import React from 'react';
import { Button } from '@/components/ui/button';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  color: string;
  action: () => void;
  disabled?: boolean;
  badge?: string;
}

interface QuickActionGridProps {
  actions: QuickAction[];
  className?: string;
}

const QuickActionGrid: React.FC<QuickActionGridProps> = ({ 
  actions, 
  className 
}) => {
  const isMobile = useIsMobile();
  
  return (
    <div className={cn(
      "grid gap-3 sm:gap-4",
      isMobile ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
      className
    )}>
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <Button
            key={action.id}
            variant="outline"
            onClick={action.action}
            disabled={action.disabled}
            className={cn(
              "h-auto p-4 flex flex-col items-center space-y-2 bg-gray-800 border-gray-700 hover:bg-gray-700 active:scale-95 transition-all duration-200 touch-manipulation relative",
              action.disabled && "opacity-50 cursor-not-allowed"
            )}
          >
            {action.badge && (
              <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1 min-w-[20px] h-5 flex items-center justify-center">
                {action.badge}
              </div>
            )}
            <div className={cn("p-3 rounded-lg", action.color)}>
              <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="text-center">
              <div className="text-white font-medium text-sm sm:text-base truncate w-full">
                {action.title}
              </div>
              <div className="text-gray-400 text-xs mt-1 line-clamp-2">
                {action.description}
              </div>
            </div>
          </Button>
        );
      })}
    </div>
  );
};

export default QuickActionGrid;
