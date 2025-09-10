import React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  className?: string;
  mobileClassName?: string;
  desktopClassName?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl' | '6xl' | '7xl' | 'full';
  padding?: boolean;
}

const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  className,
  mobileClassName,
  desktopClassName,
  maxWidth = '7xl',
  padding = true
}) => {
  const isMobile = useIsMobile();
  
  const maxWidthClass = maxWidth === 'full' ? 'w-full' : `max-w-${maxWidth}`;
  const paddingClass = padding ? (isMobile ? 'px-4 py-4' : 'px-6 py-6') : '';
  
  return (
    <div className={cn(
      maxWidthClass,
      'mx-auto',
      paddingClass,
      isMobile ? mobileClassName : desktopClassName,
      className
    )}>
      {children}
    </div>
  );
};

export default ResponsiveContainer;