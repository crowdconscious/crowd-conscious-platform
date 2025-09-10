
import React from 'react';
import ExternalLink from './ExternalLink';

interface ContentWithExternalLinkProps {
  children: React.ReactNode;
  externalLink?: string;
  linkLabel?: string;
  className?: string;
}

const ContentWithExternalLink: React.FC<ContentWithExternalLinkProps> = ({
  children,
  externalLink,
  linkLabel = 'Learn More',
  className = ''
}) => {
  return (
    <div className={`space-y-3 ${className}`}>
      {children}
      {externalLink && (
        <div className="pt-2 border-t border-gray-100">
          <ExternalLink
            url={externalLink}
            label={linkLabel}
            variant="outline"
            size="sm"
          />
        </div>
      )}
    </div>
  );
};

export default ContentWithExternalLink;
