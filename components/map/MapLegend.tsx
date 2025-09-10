
import React from 'react';
import { MapPin, CheckCircle2, Clock, CircleOff } from 'lucide-react';

const LegendItem = ({ colorClass, label }: { colorClass: string; label: string }) => (
  <div className="flex items-center gap-2 text-xs">
    <span className={`h-2.5 w-2.5 rounded-full ${colorClass}`} />
    <span>{label}</span>
  </div>
);

const MapLegend: React.FC = () => {
  return (
    <div className="bg-popover/95 text-popover-foreground border border-border rounded-md shadow-lg p-3 min-w-[180px]">
      <div className="flex items-center gap-2 mb-2">
        <MapPin className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium">Legend</span>
      </div>
      <div className="space-y-2">
        <LegendItem colorClass="bg-green-500" label="Approved" />
        <LegendItem colorClass="bg-yellow-500" label="Pending" />
        <LegendItem colorClass="bg-gray-400" label="Unverified" />
      </div>
      <div className="mt-3 pt-3 border-t border-border text-[11px] text-muted-foreground">
        Tap a marker to view details.
      </div>
    </div>
  );
};

export default MapLegend;
