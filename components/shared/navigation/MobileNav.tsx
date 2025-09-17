'use client'

import { useState, useEffect } from "react";
import { Menu, X, Home, Users, MapPin, User, Settings, Building2, TrendingUp, Shield, Trophy } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";

interface NavItem {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  path: string;
  badge?: number;
}

export function MobileNav({
  userType = "individual",
}: {
  userType?: "individual" | "brand" | "admin";
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeItem, setActiveItem] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  
  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  // Close menu when route changes
  useEffect(() => {
    setIsOpen(false);
    setActiveItem(pathname);
  }, [pathname]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden'; // Prevent scroll
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const getNavItems = (): NavItem[] => {
    if (userType === "admin") {
      return [
        { icon: Shield, label: "Admin Panel", path: "/admin" },
        { icon: Home, label: "Dashboard", path: "/dashboard" },
        { icon: Users, label: "Communities", path: "/communities" },
        { icon: Trophy, label: "Impact", path: "/impact" },
        { icon: Building2, label: "Brands", path: "/admin/brands" },
        { icon: TrendingUp, label: "Analytics", path: "/admin/analytics" },
        { icon: MapPin, label: "Map", path: "/map" },
        { icon: Settings, label: "Settings", path: "/admin/settings" },
      ];
    }

    const baseItems: NavItem[] = [
      { icon: Home, label: "Dashboard", path: "/dashboard" },
      { icon: Users, label: "Communities", path: "/communities" },
      { icon: Trophy, label: "Impact", path: "/impact" },
      { icon: MapPin, label: "Map", path: "/map" },
    ];

    if (userType === "brand") {
      // For brands, replace the generic impact with brand-specific impact
      const impactIndex = baseItems.findIndex(item => item.path === "/impact");
      if (impactIndex !== -1) {
        baseItems[impactIndex] = { icon: Trophy, label: "Impact", path: "/brand-portal/impact" };
      }
      
      baseItems.push(
        { icon: Building2, label: "Brand Portal", path: "/brand-portal" },
        { icon: TrendingUp, label: "Sponsorships", path: "/brand-portal/sponsorships" },
        { icon: User, label: "Brand Profile", path: "/brand-portal/profile" }
      );
    } else {
      baseItems.push(
        { icon: User, label: "Profile", path: "/profile" }
      );
    }

    baseItems.push({ icon: Settings, label: "Settings", path: "/settings" });
    return baseItems;
  };

  const getBottomNavItems = (): NavItem[] => {
    const allItems = getNavItems();
    // Return first 4 most important items for bottom nav
    return allItems.slice(0, 4);
  };

  const handleNavigation = (path: string) => {
    router.push(path);
    setIsOpen(false);
  };

  const isActive = (path: string) => {
    return pathname === path || pathname.startsWith(path + '/');
  };

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between px-4 h-16">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-3 rounded-lg hover:bg-muted transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isOpen}
            type="button"
          >
            {isOpen ? (
              <X size={24} className="text-foreground" />
            ) : (
              <Menu size={24} className="text-foreground" />
            )}
          </button>
          
          <h1 className="text-lg font-semibold text-foreground truncate mx-4">
            Crowd Conscious
          </h1>
          
          <button
            onClick={toggleTheme}
            className="p-3 rounded-lg hover:bg-muted transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            type="button"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      <div
        className={cn(
          "md:hidden fixed inset-0 z-40 transition-all duration-300 ease-in-out",
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        )}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />

        {/* Sidebar */}
        <div
          className={cn(
            "absolute left-0 top-16 bottom-0 w-80 max-w-[85vw] bg-background border-r border-border transition-transform duration-300 ease-in-out shadow-xl",
            isOpen ? "translate-x-0" : "-translate-x-full"
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-nav-title"
        >
          <div className="p-6">
            <h2 id="mobile-nav-title" className="text-lg font-semibold text-foreground mb-6">
              Navigation
            </h2>
            
            <nav className="space-y-2" role="navigation">
              {getNavItems().map((item, index) => (
                <button
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                  className={cn(
                    "w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-200 min-h-[48px] text-left",
                    isActive(item.path)
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "hover:bg-muted text-foreground hover:text-foreground"
                  )}
                  tabIndex={isOpen ? 0 : -1}
                  aria-current={isActive(item.path) ? "page" : undefined}
                >
                  <item.icon 
                    size={20} 
                    className={cn(
                      "flex-shrink-0",
                      isActive(item.path) ? "text-primary-foreground" : "text-muted-foreground"
                    )}
                  />
                  <span className="font-medium truncate">{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto bg-destructive text-destructive-foreground text-xs px-2 py-1 rounded-full min-w-[20px] text-center">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
            </nav>

            {/* User Info Section */}
            <div className="mt-8 pt-6 border-t border-border">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-semibold">
                  {userType === 'admin' ? 'A' : userType === 'brand' ? 'B' : 'U'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground capitalize">
                    {userType} Account
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    Logged in
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-sm border-t border-border">
        <div className="flex justify-around items-center px-2 py-2">
          {getBottomNavItems().map((item) => (
            <button
              key={item.path}
              onClick={() => handleNavigation(item.path)}
              className={cn(
                "flex flex-col items-center gap-1 p-2 rounded-lg transition-all duration-200 min-h-[48px] min-w-[48px] relative",
                isActive(item.path)
                  ? "text-teal-600"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
              aria-label={item.label}
              aria-current={isActive(item.path) ? "page" : undefined}
            >
              <item.icon 
                size={20} 
                className={cn(
                  "transition-colors",
                  isActive(item.path) ? "text-teal-600" : "text-muted-foreground"
                )}
              />
              <span className={cn(
                "text-xs font-medium truncate max-w-[60px]",
                isActive(item.path) ? "text-teal-600" : "text-muted-foreground"
              )}>
                {item.label}
              </span>
              
              {/* Active indicator */}
              {isActive(item.path) && (
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-teal-600 rounded-full" />
              )}
              
              {item.badge && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                  {item.badge}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Spacer for bottom navigation */}
      <div className="md:hidden h-16" aria-hidden="true" />
    </>
  );
}
