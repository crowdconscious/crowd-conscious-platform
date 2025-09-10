'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

const LandingCTA = () => {
  const isMobile = useIsMobile();
  
  return (
  <section className={`px-4 sm:px-6 lg:px-8 bg-background ${isMobile ? 'py-16' : 'py-24'}`}>
      <div className="max-w-4xl mx-auto text-center">
        <h2 className={`font-light text-foreground tracking-wide ${isMobile ? 'text-3xl mb-6' : 'text-5xl mb-8'}`}>
          Ready to Make a Difference?
        </h2>
        <p className={`text-muted-foreground font-light ${isMobile ? 'text-lg mb-8' : 'text-xl mb-12'}`}>
          Join thousands of conscious consumers making informed choices every day
        </p>
        <div className={`flex justify-center ${isMobile ? 'flex-col gap-4' : 'flex-col sm:flex-row gap-6'}`}>
          <Link href="/auth/signup" className={isMobile ? 'w-full' : ''}>
            <Button variant="brand" size="xl" className={`shadow-2xl touch-manipulation active:scale-95 transition-transform ${isMobile ? 'w-full px-8 text-lg font-medium' : 'px-12 text-lg font-medium'}`}>
              Get Started Today
            </Button>
          </Link>
          <Link href="/create-certification" className={isMobile ? 'w-full' : ''}>
            <Button variant="brandOutline" size="xl" className={`touch-manipulation active:scale-95 transition-transform ${isMobile ? 'w-full px-8 text-lg font-medium' : 'px-12 text-lg font-medium'}`}>
              Create a Certification
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default LandingCTA;
