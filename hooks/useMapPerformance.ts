
import { useEffect, useRef, useState } from 'react';

interface MapPerformanceMetrics {
  loadTime: number | null;
  markersAddedTime: number | null;
  lastUpdateTime: number | null;
  totalMarkers: number;
  performanceScore: 'excellent' | 'good' | 'fair' | 'poor';
}

export const useMapPerformance = (
  isMapLoading: boolean,
  markersCount: number,
  businessesCount: number
) => {
  const [metrics, setMetrics] = useState<MapPerformanceMetrics>({
    loadTime: null,
    markersAddedTime: null,
    lastUpdateTime: null,
    totalMarkers: 0,
    performanceScore: 'excellent'
  });

  const mapLoadStartTime = useRef<number | null>(null);
  const markersStartTime = useRef<number | null>(null);
  const wasLoading = useRef(false);

  // Track map loading time
  useEffect(() => {
    if (isMapLoading && !wasLoading.current) {
      mapLoadStartTime.current = Date.now();
      wasLoading.current = true;
    } else if (!isMapLoading && wasLoading.current) {
      const loadTime = mapLoadStartTime.current ? Date.now() - mapLoadStartTime.current : null;
      setMetrics(prev => ({ ...prev, loadTime }));
      wasLoading.current = false;
    }
  }, [isMapLoading]);

  // Track markers performance
  useEffect(() => {
    if (markersCount > 0 && markersCount !== metrics.totalMarkers) {
      const now = Date.now();
      
      if (markersStartTime.current === null) {
        markersStartTime.current = now;
      }

      const markersAddedTime = now - markersStartTime.current;
      
      // Calculate performance score
      let performanceScore: MapPerformanceMetrics['performanceScore'] = 'excellent';
      if (markersAddedTime > 3000) performanceScore = 'poor';
      else if (markersAddedTime > 2000) performanceScore = 'fair';
      else if (markersAddedTime > 1000) performanceScore = 'good';

      setMetrics(prev => ({
        ...prev,
        markersAddedTime,
        lastUpdateTime: now,
        totalMarkers: markersCount,
        performanceScore
      }));
    }
  }, [markersCount, metrics.totalMarkers]);

  // Reset markers timer when starting fresh
  useEffect(() => {
    if (markersCount === 0) {
      markersStartTime.current = null;
    }
  }, [markersCount]);

  const getPerformanceColor = () => {
    switch (metrics.performanceScore) {
      case 'excellent': return 'text-green-500';
      case 'good': return 'text-blue-500';
      case 'fair': return 'text-yellow-500';
      case 'poor': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getPerformanceMessage = () => {
    switch (metrics.performanceScore) {
      case 'excellent': return 'Map is running smoothly';
      case 'good': return 'Good map performance';
      case 'fair': return 'Map performance is acceptable';
      case 'poor': return 'Map may be running slowly';
      default: return 'Measuring performance...';
    }
  };

  return {
    metrics,
    getPerformanceColor,
    getPerformanceMessage,
    shouldOptimize: metrics.performanceScore === 'poor' && businessesCount > 50
  };
};
