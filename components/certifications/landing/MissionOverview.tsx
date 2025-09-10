import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const MissionOverview: React.FC = () => {
  return (
    <section>
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle>Our Mission</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Why we exist and what we stand for — making a tangible impact in your neighborhood.
            </p>
            <p className="mt-4">
              We exist to make our neighborhoods waste-free by certifying local businesses that recycle, upcycle,
              and reuse their materials in a closed loop.
            </p>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader>
            <CardTitle>What It Takes</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc pl-5 space-y-2">
              <li>Minimum 60% material reuse or recycling.</li>
              <li>Local sourcing of at least 50% of products.</li>
              <li>Transparent waste management reporting.</li>
              <li>Community education events at least twice a year.</li>
            </ul>
          </CardContent>
        </Card>
      </div>
      {/* Optional video */}
      <div className="mt-6">
        <Card className="border-border">
          <CardHeader>
            <CardTitle>Overview Video</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="aspect-video bg-muted rounded-md grid place-items-center text-muted-foreground">
              Video placeholder
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default MissionOverview;
