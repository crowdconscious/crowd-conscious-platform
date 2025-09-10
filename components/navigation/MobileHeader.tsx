'use client'

import { usePathname } from 'next/navigation';

interface MobileHeaderProps {
  className?: string;
}

export function MobileHeader({ className }: MobileHeaderProps) {
  const pathname = usePathname();

  // Generate page title based on pathname
  const getPageTitle = (path: string): string => {
    if (path === '/') return 'Crowd Conscious';
    if (path === '/dashboard') return 'Dashboard';
    if (path === '/communities') return 'Communities';
    if (path === '/map') return 'Map';
    if (path === '/profile') return 'Profile';
    if (path === '/settings') return 'Settings';
    if (path.startsWith('/brand-portal')) {
      if (path === '/brand-portal') return 'Brand Portal';
      if (path.includes('/sponsorships')) return 'Sponsorships';
      if (path.includes('/profile')) return 'Brand Profile';
      return 'Brand Portal';
    }
    if (path.startsWith('/admin')) {
      if (path === '/admin') return 'Admin Panel';
      if (path.includes('/communities')) return 'Manage Communities';
      if (path.includes('/brands')) return 'Manage Brands';
      if (path.includes('/analytics')) return 'Analytics';
      return 'Admin Panel';
    }
    
    // Fallback: clean up the path
    return path
      .split('/')
      .filter(Boolean)
      .map(segment => segment.charAt(0).toUpperCase() + segment.slice(1).replace('-', ' '))
      .join(' > ');
  };

  return (
    <div className={`md:hidden pt-16 ${className || ''}`}>
      {/* Mobile page header */}
      <div className="bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3">
        <h1 className="text-lg font-semibold text-foreground">
          {getPageTitle(pathname)}
        </h1>
      </div>
    </div>
  );
}


