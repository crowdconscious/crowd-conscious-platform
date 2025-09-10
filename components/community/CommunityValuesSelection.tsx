import React from 'react';
import { CORE_VALUES } from '@/constants/coreValues';
import { Badge } from '@/components/ui/badge';
import { CommunityFormData } from './CreateCommunityWizard';

interface CommunityValuesSelectionProps {
  formData: CommunityFormData;
  setFormData: React.Dispatch<React.SetStateAction<CommunityFormData>>;
}

const CommunityValuesSelection: React.FC<CommunityValuesSelectionProps> = ({ formData, setFormData }) => {
  const toggleValue = (valueId: string) => {
    setFormData(prev => ({
      ...prev,
      coreValues: prev.coreValues.includes(valueId)
        ? prev.coreValues.filter(id => id !== valueId)
        : [...prev.coreValues, valueId]
    }));
  };

  const isSelected = (valueId: string) => formData.coreValues.includes(valueId);
  const selectionCount = formData.coreValues.length;

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h3 className="text-xl font-semibold mb-2">Select Core Values</h3>
        <p className="text-muted-foreground mb-4">
          Choose at least 3 values that represent your community's mission
        </p>
        <div className="flex items-center justify-center gap-2">
          <Badge variant={selectionCount >= 3 ? "default" : "secondary"}>
            {selectionCount}/5 values selected
          </Badge>
          {selectionCount < 3 && (
            <Badge variant="outline">
              {3 - selectionCount} more needed
            </Badge>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {CORE_VALUES.map(value => {
          const IconComponent = value.icon;
          const selected = isSelected(value.id);
          
          return (
            <div
              key={value.id}
              className={`
                p-6 rounded-xl border-2 cursor-pointer transition-all hover:scale-105
                ${selected ? 
                  'border-primary bg-primary/10 shadow-lg' : 
                  'border-border hover:border-primary/50 bg-card'}
              `}
              onClick={() => toggleValue(value.id)}
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <div className={`
                  p-3 rounded-full transition-colors
                  ${selected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}
                `}>
                  <IconComponent size={24} />
                </div>
                <div>
                  <h3 className={`font-semibold mb-1 ${selected ? 'text-primary' : 'text-foreground'}`}>
                    {value.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {value.description}
                  </p>
                </div>
                {selected && (
                  <Badge className="bg-primary text-primary-foreground">
                    Selected
                  </Badge>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {selectionCount > 0 && (
        <div className="mt-8 p-4 bg-muted/50 rounded-lg">
          <h4 className="font-medium mb-2">Selected Values:</h4>
          <div className="flex flex-wrap gap-2">
            {formData.coreValues.map(valueId => {
              const value = CORE_VALUES.find(v => v.id === valueId);
              if (!value) return null;
              const IconComponent = value.icon;
              
              return (
                <Badge key={valueId} variant="default" className="flex items-center gap-2">
                  <IconComponent size={14} />
                  {value.name}
                </Badge>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunityValuesSelection;