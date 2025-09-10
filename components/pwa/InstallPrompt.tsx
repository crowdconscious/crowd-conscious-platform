import React from 'react';
import { Download, X, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { usePWA } from '@/hooks/usePWA';

const InstallPrompt = () => {
  const { isInstallable, installApp } = usePWA();
  const [dismissed, setDismissed] = React.useState(false);

  if (!isInstallable || dismissed) return null;

  return (
    <Card className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-80 border-primary/20 bg-background/95 backdrop-blur">
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <Smartphone className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1 space-y-2">
            <h4 className="text-sm font-medium">Install Crowd Conscious</h4>
            <p className="text-xs text-muted-foreground">
              Install our app for a better experience with offline access and notifications.
            </p>
            <div className="flex items-center space-x-2">
              <Button 
                size="sm" 
                onClick={installApp}
                className="flex items-center space-x-1"
              >
                <Download className="w-3 h-3" />
                <span>Install</span>
              </Button>
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={() => setDismissed(true)}
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default InstallPrompt;