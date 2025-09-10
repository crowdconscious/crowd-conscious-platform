import React from 'react';
import { CheckCircle, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

// Optimistic update states
export type OptimisticState = 'idle' | 'pending' | 'success' | 'error';

interface OptimisticActionProps {
  state: OptimisticState;
  onRetry?: () => void;
  onUndo?: () => void;
  children: React.ReactNode;
  className?: string;
}

// Component for optimistic updates with visual feedback
export const OptimisticAction = ({ 
  state, 
  onRetry, 
  onUndo, 
  children, 
  className 
}: OptimisticActionProps) => {
  return (
    <div className={cn(
      "relative transition-all duration-200",
      state === 'pending' && "opacity-70",
      state === 'error' && "opacity-50",
      className
    )}>
      {children}
      
      {/* Status overlay */}
      {state !== 'idle' && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded">
          <div className="flex items-center gap-2">
            {state === 'pending' && (
              <>
                <Loader2 className="animate-spin" size={16} />
                <span className="text-sm">Saving...</span>
              </>
            )}
            
            {state === 'success' && (
              <>
                <CheckCircle className="text-success" size={16} />
                <span className="text-sm text-success">Saved</span>
              </>
            )}
            
            {state === 'error' && (
              <div className="flex items-center gap-2">
                <X className="text-destructive" size={16} />
                <span className="text-sm text-destructive">Failed</span>
                {onRetry && (
                  <Button size="sm" variant="outline" onClick={onRetry}>
                    Retry
                  </Button>
                )}
                {onUndo && (
                  <Button size="sm" variant="outline" onClick={onUndo}>
                    Undo
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Hook for managing optimistic updates
export const useOptimisticUpdate = <T,>(initialData: T) => {
  const [data, setData] = React.useState(initialData);
  const [optimisticData, setOptimisticData] = React.useState<T | null>(null);
  const [state, setState] = React.useState<OptimisticState>('idle');

  const update = React.useCallback(async (
    optimisticValue: T,
    asyncUpdate: () => Promise<T>
  ) => {
    // Apply optimistic update immediately
    setOptimisticData(optimisticValue);
    setState('pending');

    try {
      // Perform the actual update
      const result = await asyncUpdate();
      setData(result);
      setOptimisticData(null);
      setState('success');
      
      // Clear success state after a delay
      setTimeout(() => setState('idle'), 2000);
      
      return result;
    } catch (error) {
      // Revert optimistic update on error
      setOptimisticData(null);
      setState('error');
      throw error;
    }
  }, []);

  const retry = React.useCallback(async (asyncUpdate: () => Promise<T>) => {
    setState('pending');
    try {
      const result = await asyncUpdate();
      setData(result);
      setState('success');
      setTimeout(() => setState('idle'), 2000);
      return result;
    } catch (error) {
      setState('error');
      throw error;
    }
  }, []);

  const undo = React.useCallback(() => {
    setOptimisticData(null);
    setState('idle');
  }, []);

  return {
    data: optimisticData ?? data,
    state,
    update,
    retry,
    undo,
    isOptimistic: optimisticData !== null
  };
};

// Toast-like notification for optimistic updates
export const OptimisticToast = ({ 
  state, 
  message, 
  onRetry, 
  onUndo 
}: { 
  state: OptimisticState;
  message: string;
  onRetry?: () => void;
  onUndo?: () => void;
}) => {
  if (state === 'idle') return null;

  return (
    <Card className={cn(
      "fixed bottom-4 right-4 p-4 shadow-lg z-50 min-w-[300px]",
      "transition-all duration-300 transform",
      state === 'pending' && "bg-blue-50 border-blue-200",
      state === 'success' && "bg-green-50 border-green-200",
      state === 'error' && "bg-red-50 border-red-200"
    )}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {state === 'pending' && <Loader2 className="animate-spin text-blue-600" size={16} />}
          {state === 'success' && <CheckCircle className="text-green-600" size={16} />}
          {state === 'error' && <X className="text-red-600" size={16} />}
          <span className="text-sm font-medium">{message}</span>
        </div>
        
        <div className="flex gap-1">
          {state === 'error' && onUndo && (
            <Button size="sm" variant="ghost" onClick={onUndo}>
              Undo
            </Button>
          )}
          {state === 'error' && onRetry && (
            <Button size="sm" variant="ghost" onClick={onRetry}>
              Retry
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};