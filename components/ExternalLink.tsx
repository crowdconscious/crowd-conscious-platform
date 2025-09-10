
import React from 'react';
import { ExternalLink as ExternalLinkIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ExternalLinkProps {
  url: string;
  label?: string;
  className?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg';
}

const ExternalLink: React.FC<ExternalLinkProps> = ({
  url,
  label = 'Visit Link',
  className = '',
  variant = 'outline',
  size = 'sm'
}) => {
  if (!url?.trim()) return null;

  const handleClick = () => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleClick}
      className={`inline-flex items-center gap-2 ${className}`}
    >
      <ExternalLinkIcon size={14} />
      {label}
    </Button>
  );
};

export default ExternalLink;
