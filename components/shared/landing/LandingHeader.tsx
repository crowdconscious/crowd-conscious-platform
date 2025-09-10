import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

const LandingHeader = () => {
  const isMobile = useIsMobile();
  
  return (
    <header className="bg-background/95 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`flex items-center justify-between ${isMobile ? 'h-14' : 'h-16'}`}>
          <Link to="/landing" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <div className={`bg-background rounded-full flex items-center justify-center shadow-lg border border-border overflow-hidden ${isMobile ? 'w-8 h-8' : 'w-10 h-10'}`}>
              <img 
                src="/lovable-uploads/5cb9cf0a-38e3-4a79-a35d-e01a23a66bac.png" 
                alt="Conscious Logo" 
                className={`object-contain ${isMobile ? 'w-6 h-6' : 'w-8 h-8'}`}
              />
            </div>
            <span className={`font-bold bg-gradient-to-r from-[hsl(var(--brand-start))] to-[hsl(var(--brand-end))] bg-clip-text text-transparent ${isMobile ? 'text-lg' : 'text-xl'}`}>
              Conscious
            </span>
          </Link>
          
          {isMobile ? (
            // Mobile menu - simplified
            <div className="flex items-center space-x-2">
              <Link to="/login">
                <Button variant="ghost" size="sm" className="text-sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/register-free">
                <Button variant="brand" size="sm" className="text-sm">
                  Join
                </Button>
              </Link>
            </div>
          ) : (
            // Desktop menu - full
            <div className="flex items-center space-x-4">
              <Link to="/certifications" className="text-muted-foreground hover:text-foreground">Discover Communities</Link>
              <Link to="/brand-portal" className="text-muted-foreground hover:text-foreground">Brand Portal</Link>
              <Link to="/login">
                <Button variant="brandOutline">
                  Sign In
                </Button>
              </Link>
              <Link to="/register-free">
                <Button variant="brand">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default LandingHeader;
