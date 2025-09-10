
import React from 'react';
import { Trophy, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import SocialShareButton from './SocialShareButton';
import { createAchievementShareContent } from '@/utils/shareContent';

interface AchievementShareProps {
  type: 'certification' | 'challenge';
  name: string;
  userProfile: any;
  onClose?: () => void;
  className?: string;
}

const AchievementShare: React.FC<AchievementShareProps> = ({
  type,
  name,
  userProfile,
  onClose,
  className = ''
}) => {
  const shareContent = createAchievementShareContent(type, {
    title: name,
    description: `Congratulations to ${userProfile?.first_name || 'community member'} on this achievement!`,
    date: new Date().toISOString()
  });
  const Icon = type === 'certification' ? Trophy : Award;

  return (
    <Card className={`border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 ${className}`}>
      <CardContent className="p-6 text-center">
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center">
            <Icon size={32} className="text-white" />
          </div>
        </div>
        
        <h3 className="text-xl font-bold text-gray-800 mb-2">
          Congratulations! 🎉
        </h3>
        
        <p className="text-gray-600 mb-2">
          You've earned: <span className="font-semibold text-green-700">{name}</span>
        </p>
        
        <p className="text-sm text-gray-500 mb-4">
          Share your achievement and inspire others to join Crowd Conscious!
        </p>
        
        <div className="flex items-center justify-center space-x-3">
          <SocialShareButton
            content={shareContent}
            variant="default"
            size="sm"
          />
          
          {onClose && (
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default AchievementShare;
