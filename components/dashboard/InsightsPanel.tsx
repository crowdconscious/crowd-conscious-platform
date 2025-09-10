
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';

interface InsightsPanelProps {
  dashboardStats: any;
  isPro: boolean;
}

const InsightsPanel: React.FC<InsightsPanelProps> = ({
  dashboardStats,
  isPro
}) => {
  const [showInsights, setShowInsights] = useState(false);

  return (
    <Card className="border-l-4 border-l-blue-500 bg-blue-50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center text-blue-900">
            <Info className="w-5 h-5 mr-2" />
            Impact Insights
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowInsights(!showInsights)}
            className="text-blue-700 hover:text-blue-900"
          >
            {showInsights ? 'Hide' : 'Show'} Details
          </Button>
        </div>
      </CardHeader>
      {showInsights && (
        <CardContent className="pt-0">
          <div className="space-y-3 text-sm text-blue-800">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium mb-2">Your Impact This Month</h4>
                <ul className="space-y-1 text-blue-700">
                  <li>• Events attended: {dashboardStats?.eventsJoined || 0} (+{(dashboardStats?.eventsJoined || 0) * 10} impact points)</li>
                  <li>• Polls answered: {dashboardStats?.pollsAnswered || 0} (+{(dashboardStats?.pollsAnswered || 0) * 5} impact points)</li>
                  <li>• Feedback submitted: {dashboardStats?.feedbackSubmitted || 0} (+{(dashboardStats?.feedbackSubmitted || 0) * 15} impact points)</li>
                  {isPro && (
                    <>
                      <li>• Events created: {dashboardStats?.eventsCreated || 0} (+{(dashboardStats?.eventsCreated || 0) * 25} impact points)</li>
                      <li>• Polls created: {dashboardStats?.pollsCreated || 0} (+{(dashboardStats?.pollsCreated || 0) * 20} impact points)</li>
                    </>
                  )}
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-2">Ways to Increase Impact</h4>
                <ul className="space-y-1 text-blue-700">
                  <li>• Join community discussions (+5 points each)</li>
                  <li>• Attend sustainability events (+10 points each)</li>
                  <li>• Apply for certifications (+50 points when approved)</li>
                  {!isPro && <li>• Upgrade to Pro to create events (+25 points each)</li>}
                  <li>• Share achievements on social media</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
};

export default InsightsPanel;
