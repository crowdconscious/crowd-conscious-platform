'use client';

import React from 'react';

export default function ResponsiveDebug() {
  return (
    <div className="fixed top-4 right-4 z-50 p-2 glass rounded-lg text-xs font-mono">
      <div className="md:hidden">
        📱 Mobile: &lt;768px
      </div>
      <div className="hidden md:block desktop:hidden">
        💻 Tablet: 768px-1024px
      </div>
      <div className="hidden desktop:block">
        🖥️ Desktop: &gt;1024px
      </div>
      <div className="mt-1 text-text-tertiary">
        Window: {typeof window !== 'undefined' ? window.innerWidth : 'N/A'}px
      </div>
    </div>
  );
}
