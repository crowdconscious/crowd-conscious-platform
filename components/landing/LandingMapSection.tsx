import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import GoogleMapView from '@/components/GoogleMapView';
import { useIsMobile } from '@/hooks/use-mobile';

const LandingMapSection = () => {
  const isMobile = useIsMobile();
  
  return (
  <section className={`px-4 sm:px-6 lg:px-8 bg-background ${isMobile ? 'py-16' : 'py-24'}`}>
      <div className="max-w-7xl mx-auto">
        <div className={`text-center ${isMobile ? 'mb-8' : 'mb-16'}`}>
          <h2 className={`font-light text-foreground tracking-wide ${isMobile ? 'text-3xl mb-4' : 'text-5xl mb-6'}`}>
            Discover Conscious Businesses Near You
          </h2>
          <p className={`text-muted-foreground max-w-3xl mx-auto font-light ${isMobile ? 'text-lg mb-6' : 'text-xl mb-8'}`}>
            Explore our interactive map to find ethical, sustainable, and conscious businesses in your area. 
            Each location has been verified and rated by our community.
          </p>
          <div className={`flex justify-center items-center ${isMobile ? 'flex-col gap-3 mb-8' : 'flex-col sm:flex-row gap-4 mb-12'}`}>
            <Link to="/register" className={isMobile ? 'w-full' : ''}>
              <Button variant="brand" className={`touch-manipulation active:scale-95 transition-transform ${isMobile ? 'w-full px-6 py-3 text-base font-medium' : 'px-8 py-3 text-lg font-medium'}`}>
                Sign Up to Access Full Features
              </Button>
            </Link>
            {!isMobile && (
              <p className="text-muted-foreground text-sm">
                Create an account to rate businesses, join the community, and more
              </p>
            )}
          </div>
        </div>
        
        <div className={`bg-card/50 border border-border backdrop-blur-sm ${isMobile ? 'rounded-2xl p-4' : 'rounded-3xl p-8'}`}>
          <div className={isMobile ? 'h-64' : ''}>
            <GoogleMapView />
          </div>
        </div>
        
        {isMobile && (
          <p className="text-muted-foreground text-sm text-center mt-4">
            Create an account to rate businesses, join the community, and more
          </p>
        )}
      </div>
    </section>
  );
};

export default LandingMapSection;
