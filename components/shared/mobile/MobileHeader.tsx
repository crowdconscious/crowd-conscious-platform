import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, MoreVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MobileHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  onMenu?: () => void;
  rightContent?: React.ReactNode;
  className?: string;
  transparent?: boolean;
}

const MobileHeader: React.FC<MobileHeaderProps> = ({
  title,
  subtitle,
  onBack,
  onMenu,
  rightContent,
  className,
  transparent = false
}) => {
  return (
    <div className={cn(
      "flex items-center justify-between h-14 px-4",
      !transparent && "bg-background border-b border-border",
      className
    )}>
      <div className="flex items-center space-x-3 min-w-0 flex-1">
        {onBack && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onBack}
            className="p-2 touch-manipulation"
          >
            <ArrowLeft size={20} />
          </Button>
        )}
        
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold text-foreground truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-muted-foreground truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        {rightContent}
        {onMenu && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onMenu}
            className="p-2 touch-manipulation"
          >
            <MoreVertical size={20} />
          </Button>
        )}
      </div>
    </div>
  );
};

export default MobileHeader;