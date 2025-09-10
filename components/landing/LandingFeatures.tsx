
'use client';

import React from 'react';
import { MapPin, Users, MessageSquare, Award } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

const LandingFeatures = () => {
  const isMobile = useIsMobile();
  
  const features = [{
    icon: MapPin,
    title: 'Conscious Locations',
    description: 'Discover ethical businesses and sustainable locations in your area'
  }, {
    icon: Users,
    title: 'Community Hub',
    description: 'Connect with like-minded consumers and share experiences'
  }, {
    icon: MessageSquare,
    title: 'Feedback Center',
    description: 'Rate and review businesses based on their conscious practices'
  }, {
    icon: Award,
    title: 'Get Certified',
    description: 'Showcase your commitment to conscious business practices'
  }];

  return (
    <section className={`px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-900 to-black ${isMobile ? 'py-16' : 'py-24'}`}>
      <div className="max-w-7xl mx-auto">
        <div className={`text-center ${isMobile ? 'mb-12' : 'mb-20'}`}>
          <h2 className={`font-light text-white tracking-wide ${isMobile ? 'text-3xl mb-4' : 'text-5xl mb-6'}`}>
            Everything You Need for Conscious Choices
          </h2>
          <p className={`text-gray-400 max-w-3xl mx-auto font-light ${isMobile ? 'text-lg' : 'text-xl'}`}>
            Join our platform to access all features and make informed decisions about where you spend your money
          </p>
        </div>
        
        <div className={`grid gap-6 ${isMobile ? 'grid-cols-1 sm:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-4 gap-8'}`}>
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div 
                key={index} 
                className={`bg-gray-900/50 border border-gray-800 hover:border-teal-400/50 transition-all duration-300 backdrop-blur-sm touch-manipulation hover:scale-105 ${isMobile ? 'rounded-2xl p-6' : 'rounded-3xl p-8'}`}
              >
                <div className={`bg-gradient-to-r from-teal-500 to-cyan-500 rounded-lg flex items-center justify-center shadow-lg ${isMobile ? 'w-12 h-12 mb-4' : 'w-14 h-14 mb-6'}`}>
                  <Icon size={isMobile ? 24 : 28} className="text-white" />
                </div>
                <h3 className={`font-medium text-white ${isMobile ? 'text-lg mb-3' : 'text-xl mb-4'}`}>
                  {feature.title}
                </h3>
                <p className={`text-gray-400 font-light ${isMobile ? 'text-sm' : ''}`}>
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default LandingFeatures;
