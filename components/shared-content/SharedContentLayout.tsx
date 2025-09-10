
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface SharedContentLayoutProps {
  title: string;
  contentType: string;
  children: React.ReactNode;
  headerContent?: React.ReactNode;
  footerContent?: React.ReactNode;
}

const SharedContentLayout: React.FC<SharedContentLayoutProps> = ({
  title,
  contentType,
  children,
  headerContent,
  footerContent
}) => {
  return (
    <div className="min-h-screen bg-black p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-teal-400 mb-2">Crowd Conscious</h1>
          <p className="text-gray-400">{contentType}</p>
        </div>

        <Card className="bg-gray-900 border-gray-700">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-white mb-3">
              {title}
            </CardTitle>
            {headerContent}
          </CardHeader>
          
          <CardContent>
            {children}
          </CardContent>
        </Card>

        {footerContent}

        {/* Footer */}
        <div className="text-center mt-8">
          <p className="text-gray-500 text-sm mb-2">
            Powered by Crowd Conscious
          </p>
          <a 
            href="https://app.crowdconscious.app" 
            className="text-teal-400 hover:text-teal-300 text-sm underline"
          >
            Join our sustainability community
          </a>
        </div>
      </div>
    </div>
  );
};

export default SharedContentLayout;
