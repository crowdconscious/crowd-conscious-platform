import React from 'react';
import Image from 'next/image';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24'
};

const textSizeClasses = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
  xl: 'text-2xl'
};

export default function Logo({ size = 'md', showText = true, className = '' }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Preferred: provided brand SVG in /public/logo.svg; fallback to simple gradient dot */}
      <div className={`${sizeClasses[size]} flex-shrink-0 relative`}>
        <Image src="/logo.svg" alt="Crowd Conscious logo" fill sizes="(max-width:768px) 32px, 64px" className="object-contain" priority />
      </div>
      
      {/* Text */}
      {showText && (
        <span className={`font-bold tracking-wider ${textSizeClasses[size]} gradient-text`}>
          Crowd Conscious
        </span>
      )}
    </div>
  );
}
