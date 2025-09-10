import React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface MobileLayoutProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  enablePullToRefresh?: boolean;
  onRefresh?: () => void;
}

const MobileLayout: React.FC<MobileLayoutProps> = ({
  children,
  header,
  footer,
  className,
  enablePullToRefresh = false,
  onRefresh
}) => {
  const isMobile = useIsMobile();

  if (!isMobile) {
    return (
      <div className={cn("min-h-screen flex flex-col", className)}>
        {header && (
          <header className="sticky top-0 z-10 card border-b-0 rounded-none">
            {header}
          </header>
        )}
        <main className="flex-1 container mx-auto px-4 py-6">{children}</main>
        {footer}
      </div>
    );
  }

  return (
    <div className={cn("min-h-screen flex flex-col bg-background", className)}>
      {header && (
        <header className="sticky top-0 z-10 glass-effect border-b border-white/10 animate-slide-up">
          <div className="h-header flex items-center">
            {header}
          </div>
        </header>
      )}
      
      <main className="flex-1 overflow-y-auto touch-pan-y">
        <div className="mobile-container space-y-4 animate-fade-in-up">
          {children}
        </div>
      </main>
      
      {footer && (
        <footer className="sticky bottom-0 z-10 card border-t-0 rounded-none animate-slide-up">
          <div className="h-nav flex items-center">
            {footer}
          </div>
        </footer>
      )}
    </div>
  );
};

export default MobileLayout;