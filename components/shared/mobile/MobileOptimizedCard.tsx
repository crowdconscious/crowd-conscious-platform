
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface MobileOptimizedCardProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  compact?: boolean;
  interactive?: boolean;
}

const MobileOptimizedCard: React.FC<MobileOptimizedCardProps> = ({
  title,
  children,
  className,
  compact = false,
  interactive = false
}) => {
  return (
    <Card className={cn(
      "bg-gray-800 border-gray-700 transition-all duration-200",
      compact && "p-2",
      interactive && "hover:bg-gray-750 active:scale-[0.98] touch-manipulation",
      className
    )}>
      <CardHeader className={cn("pb-2", compact && "pb-1 px-3 pt-3")}>
        <CardTitle className={cn(
          "text-white",
          compact ? "text-sm" : "text-base sm:text-lg"
        )}>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className={cn("pt-0", compact && "px-3 pb-3")}>
        {children}
      </CardContent>
    </Card>
  );
};

export default MobileOptimizedCard;
