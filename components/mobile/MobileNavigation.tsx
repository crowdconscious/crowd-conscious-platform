import React from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface NavigationItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
  disabled?: boolean;
}

interface MobileNavigationProps {
  items: NavigationItem[];
  activeItem: string;
  onItemClick: (itemId: string) => void;
  className?: string;
}

const MobileNavigation: React.FC<MobileNavigationProps> = ({
  items,
  activeItem,
  onItemClick,
  className
}) => {
  return (
    <nav className={cn("grid gap-1 p-2", className)}>
      <div className="grid grid-cols-2 gap-2">
        {items.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeItem === item.id;
          
          return (
            <Button
              key={item.id}
              variant={isActive ? "default" : "ghost"}
              size="touch"
              onClick={() => onItemClick(item.id)}
              disabled={item.disabled}
              className={cn(
                "h-auto py-3 px-4 flex flex-col items-center space-y-1 relative animate-hover-lift",
                `animate-stagger-${Math.min(index + 1, 4)}`,
                isActive && "bg-primary text-primary-foreground shadow-lg scale-105",
                !isActive && "hover:bg-muted text-muted-foreground hover:text-foreground"
              )}
            >
              {item.badge && (
                <div className="absolute -top-1 -right-1 bg-error text-white text-xs rounded-full min-w-[18px] h-4 flex items-center justify-center px-1 animate-pulse-subtle">
                  {item.badge}
                </div>
              )}
              <Icon size={20} />
              <span className="text-xs font-medium truncate w-full text-center">
                {item.label}
              </span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileNavigation;