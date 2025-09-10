
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronRight, Zap } from 'lucide-react';

interface QuickAction {
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
  action: string;
  impact: string;
}

interface QuickActionsGridProps {
  quickActions: QuickAction[];
  onQuickAction?: (action: string) => void;
}

const QuickActionsGrid: React.FC<QuickActionsGridProps> = ({
  quickActions,
  onQuickAction
}) => {
  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="flex items-center text-white">
          <Zap className="w-5 h-5 mr-2 text-yellow-500" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((action, index) => (
            <button
              key={index}
              onClick={() => onQuickAction?.(action.action)}
              className="p-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-left group border border-gray-600"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg ${action.color} bg-opacity-20`}>
                  <action.icon className="w-5 h-5 text-white" />
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
              </div>
              <h3 className="font-medium text-white mb-1">{action.title}</h3>
              <p className="text-sm text-gray-300 mb-2">{action.description}</p>
              <p className="text-xs text-green-400 font-medium">{action.impact}</p>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickActionsGrid;
