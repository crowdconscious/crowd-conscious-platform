
'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

const LandingHero = () => {
  const isMobile = useIsMobile();
  
  return (
    <section className={`px-4 sm:px-6 lg:px-8 relative ${isMobile ? 'py-12' : 'py-24'}`}>
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-900/50 to-black"></div>
      <div className="max-w-7xl mx-auto text-center relative z-10">
        <Link href="/" className="inline-block hover:opacity-80 transition-opacity">
          <div className={`bg-black flex items-center justify-center shadow-2xl border border-gray-700 overflow-hidden mx-auto rounded-full ${isMobile ? 'w-24 h-24 mb-6' : 'w-32 h-32 mb-8'}`}>
            <img 
              src="/lovable-uploads/5cb9cf0a-38e3-4a79-a35d-e01a23a66bac.png" 
              alt="Conscious Logo" 
              className={`object-contain ${isMobile ? 'w-16 h-16' : 'w-20 h-20'}`}
            />
          </div>
        </Link>
        
        <p className={`text-gray-300 leading-relaxed font-light max-w-4xl mx-auto ${isMobile ? 'text-lg mb-8' : 'text-xl md:text-2xl mb-12'}`}>
          Join your local community, discover needs, and create positive change through collective action and brand partnerships.
        </p>
        
        <div className={`flex gap-4 justify-center items-center ${isMobile ? 'flex-col w-full' : 'flex-col sm:flex-row gap-6'}`}>
          <Link href="/auth/signup" className={isMobile ? 'w-full' : ''}>
            <Button className={`bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white font-medium shadow-2xl touch-manipulation active:scale-95 transition-transform ${isMobile ? 'w-full py-4 text-lg' : 'px-10 py-4 text-lg'}`}>
              Get Started
              <ArrowRight className="ml-2" size={20} />
            </Button>
          </Link>
          <Link href="/auth/login" className={isMobile ? 'w-full' : ''}>
            <Button variant="outline" className={`bg-transparent border-2 border-teal-400 text-teal-400 hover:bg-teal-400/10 font-medium touch-manipulation active:scale-95 transition-transform ${isMobile ? 'w-full py-4 text-lg' : 'px-10 py-4 text-lg'}`}>
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default LandingHero;
