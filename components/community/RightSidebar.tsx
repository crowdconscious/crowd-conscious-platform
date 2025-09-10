
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, Star, TrendingUp, CalendarDays, ArrowRight } from 'lucide-react';

const RightSidebar: React.FC = () => {
  return (
    <aside className="space-y-6">
      {/* Tips */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white text-base flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-yellow-400" />
            Quick Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-gray-300 space-y-3">
          <p>• Use the filters above the feed to find relevant posts faster.</p>
          <p>• Click a post to open comments and join the conversation.</p>
          <p>• Share wins or ask for help — short and clear gets more replies.</p>
        </CardContent>
      </Card>

      {/* Trending topics */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-teal-400" />
            Trending Topics
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {['#air-quality', '#zero-waste', '#local-events', '#water', '#mobility'].map((tag) => (
            <Badge key={tag} variant="secondary" className="bg-gray-800 text-gray-200 hover:bg-gray-700">
              {tag}
            </Badge>
          ))}
        </CardContent>
      </Card>

      {/* Get involved */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white text-base flex items-center gap-2">
            <Star className="h-4 w-4 text-amber-400" />
            Get Involved
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            onClick={() => (window.location.href = '/?tab=events')}
            className="w-full justify-between"
            variant="secondary"
          >
            <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" /> Events & Challenges</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    </aside>
  );
};

export default RightSidebar;
