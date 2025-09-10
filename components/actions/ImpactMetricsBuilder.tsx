import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2, Target, TrendingUp, Users, Leaf } from 'lucide-react';

interface ImpactMetric {
  id: string;
  name: string;
  category: string;
  target: number;
  unit: string;
  description: string;
}

interface ImpactMetricsBuilderProps {
  metrics: ImpactMetric[];
  onChange: (metrics: ImpactMetric[]) => void;
}

const metricCategories = [
  { value: 'environmental', label: 'Environmental', icon: Leaf },
  { value: 'social', label: 'Social Impact', icon: Users },
  { value: 'economic', label: 'Economic', icon: TrendingUp },
  { value: 'community', label: 'Community Growth', icon: Target }
];

const commonMetrics = {
  environmental: [
    { name: 'CO2 Reduced', unit: 'kg' },
    { name: 'Waste Diverted', unit: 'kg' },
    { name: 'Trees Planted', unit: 'trees' },
    { name: 'Water Saved', unit: 'liters' }
  ],
  social: [
    { name: 'People Helped', unit: 'people' },
    { name: 'Volunteer Hours', unit: 'hours' },
    { name: 'Events Attended', unit: 'attendees' },
    { name: 'Families Supported', unit: 'families' }
  ],
  economic: [
    { name: 'Funds Raised', unit: 'USD' },
    { name: 'Local Jobs Created', unit: 'jobs' },
    { name: 'Businesses Supported', unit: 'businesses' },
    { name: 'Cost Savings', unit: 'USD' }
  ],
  community: [
    { name: 'New Members', unit: 'members' },
    { name: 'Partnerships Formed', unit: 'partnerships' },
    { name: 'Projects Completed', unit: 'projects' },
    { name: 'Skills Developed', unit: 'skills' }
  ]
};

const ImpactMetricsBuilder: React.FC<ImpactMetricsBuilderProps> = ({ metrics, onChange }) => {
  const [newMetric, setNewMetric] = useState<Partial<ImpactMetric>>({
    category: '',
    name: '',
    target: 0,
    unit: '',
    description: ''
  });

  const addMetric = () => {
    if (!newMetric.name || !newMetric.category || !newMetric.target || !newMetric.unit) {
      return;
    }

    const metric: ImpactMetric = {
      id: Date.now().toString(),
      name: newMetric.name,
      category: newMetric.category,
      target: newMetric.target,
      unit: newMetric.unit,
      description: newMetric.description || ''
    };

    onChange([...metrics, metric]);
    setNewMetric({
      category: '',
      name: '',
      target: 0,
      unit: '',
      description: ''
    });
  };

  const removeMetric = (id: string) => {
    onChange(metrics.filter(m => m.id !== id));
  };

  const selectCommonMetric = (metricTemplate: { name: string; unit: string }) => {
    setNewMetric(prev => ({
      ...prev,
      name: metricTemplate.name,
      unit: metricTemplate.unit
    }));
  };

  const selectedCategory = metricCategories.find(cat => cat.value === newMetric.category);
  const CategoryIcon = selectedCategory?.icon || Target;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Target size={16} className="text-primary" />
        <Label className="text-base font-medium">Impact Metrics</Label>
      </div>

      {/* Existing Metrics */}
      {metrics.length > 0 && (
        <div className="space-y-3">
          {metrics.map(metric => {
            const category = metricCategories.find(cat => cat.value === metric.category);
            const MetricIcon = category?.icon || Target;
            
            return (
              <Card key={metric.id}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="p-2 bg-primary/10 rounded-full">
                        <MetricIcon size={16} className="text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium">{metric.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Target: {metric.target.toLocaleString()} {metric.unit} • {category?.label}
                        </div>
                        {metric.description && (
                          <div className="text-sm text-muted-foreground mt-1">
                            {metric.description}
                          </div>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeMetric(metric.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add New Metric */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Plus size={16} />
            Add Impact Metric
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Category Selection */}
          <div className="space-y-2">
            <Label>Category</Label>
            <Select
              value={newMetric.category}
              onValueChange={(value) => setNewMetric(prev => ({ ...prev, category: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {metricCategories.map(category => {
                  const IconComponent = category.icon;
                  return (
                    <SelectItem key={category.value} value={category.value}>
                      <div className="flex items-center gap-2">
                        <IconComponent size={14} />
                        {category.label}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Common Metrics Shortcuts */}
          {newMetric.category && (
            <div className="space-y-2">
              <Label className="text-sm">Quick Select</Label>
              <div className="flex flex-wrap gap-2">
                {commonMetrics[newMetric.category as keyof typeof commonMetrics]?.map(metric => (
                  <Button
                    key={metric.name}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => selectCommonMetric(metric)}
                    className="text-xs"
                  >
                    {metric.name} ({metric.unit})
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Metric Name</Label>
              <Input
                placeholder="e.g., Trees Planted"
                value={newMetric.name}
                onChange={(e) => setNewMetric(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Unit</Label>
              <Input
                placeholder="e.g., trees, kg, people"
                value={newMetric.unit}
                onChange={(e) => setNewMetric(prev => ({ ...prev, unit: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Target Value</Label>
            <Input
              type="number"
              min="1"
              placeholder="e.g., 100"
              value={newMetric.target || ''}
              onChange={(e) => setNewMetric(prev => ({ ...prev, target: parseInt(e.target.value) || 0 }))}
            />
          </div>

          <div className="space-y-2">
            <Label>Description (Optional)</Label>
            <Input
              placeholder="How will this be measured?"
              value={newMetric.description}
              onChange={(e) => setNewMetric(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <Button
            type="button"
            onClick={addMetric}
            disabled={!newMetric.name || !newMetric.category || !newMetric.target || !newMetric.unit}
            className="w-full"
          >
            <Plus size={16} className="mr-2" />
            Add Metric
          </Button>
        </CardContent>
      </Card>

      {metrics.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-4">
          Add impact metrics to track the success of your action
        </p>
      )}
    </div>
  );
};

export default ImpactMetricsBuilder;
