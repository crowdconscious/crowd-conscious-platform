'use client';

import { useEffect } from 'react';
import TestProfileCreation from '@/components/shared/debug/TestProfileCreation';
import ProfileDebug from '@/components/shared/debug/ProfileDebug';

export default function DebugPage() {
  useEffect(() => {
    console.log('=== COMPONENT DEBUG INFO ===');
    console.log('Sidebar elements:', document.querySelectorAll('aside').length);
    console.log('Button elements:', document.querySelectorAll('button').length);
    console.log('Section elements:', document.querySelectorAll('section').length);
    console.log('Cards:', document.querySelectorAll('.feature-card, [class*="card"]').length);
    console.log('Gradient text:', document.querySelectorAll('.gradient-text').length);
    console.log('Badges:', document.querySelectorAll('[class*="badge-"]').length);
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Debug Page</h1>
      <p className="mb-4">Check browser console for component counts.</p>
      
      <div className="space-y-8">
        <ProfileDebug />
        
        <TestProfileCreation />
        
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Style Tests</h2>
          <div className="bg-teal-600 text-white p-4 rounded">
            Teal background test - if you see this with proper styling, Tailwind is working!
          </div>
          <div className="feature-card">
            Feature card test - this should have white background and shadow
          </div>
          <span className="badge-clean-air">Clean Air Badge Test</span>
        </div>
      </div>
    </div>
  );
}

