import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

interface MobileModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxHeight?: boolean;
  className?: string;
}

const MobileModal: React.FC<MobileModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxHeight = true,
  className
}) => {
  const isMobile = useIsMobile();

  if (!isOpen) return null;

  if (!isMobile) {
    // Desktop fallback
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className={cn("bg-white rounded-xl shadow-lg max-w-2xl w-full", maxHeight && "max-h-[90vh] overflow-y-auto", className)}>
          <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
            <h2 className="text-xl font-bold">{title}</h2>
            <Button variant="ghost" onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X size={20} />
            </Button>
          </div>
          <div className="p-6">
            {children}
          </div>
        </div>
      </div>
    );
  }

  // Mobile-optimized modal
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex flex-col z-50">
      {/* Header */}
      <div className="bg-white border-b p-4 flex justify-between items-center">
        <h2 className="text-lg font-bold text-gray-900 truncate">{title}</h2>
        <Button 
          variant="ghost" 
          onClick={onClose} 
          className="text-gray-500 hover:text-gray-700 touch-manipulation p-2"
        >
          <X size={20} />
        </Button>
      </div>
      
      {/* Content */}
      <div className={cn(
        "bg-white flex-1 overflow-y-auto p-4 space-y-4",
        className
      )}>
        {children}
      </div>
    </div>
  );
};

export default MobileModal;