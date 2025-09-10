import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Brand { id: string; name: string; logo_url: string | null }

const ProgressAchievements: React.FC<{ brands: Brand[] }> = ({ brands }) => {
  const milestones = [
    'Founded (Jan 2024)',
    'First Certified Business (Mar 2024)',
    '20 Businesses Certified (Sep 2024)',
    'Community Event Reached 500 People (Dec 2024)'
  ];

  return (
    <section className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Our Journey So Far</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">From our first milestone to our latest impact, here’s how far we’ve come.</p>
          <div className="flex overflow-x-auto gap-4 pb-2">
            {milestones.map((m, i) => (
              <div key={i} className="min-w-[220px] px-4 py-3 rounded-md border border-border/60 bg-background">
                <div className="text-sm font-medium">{m}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle>Featured Brands</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {brands.map((b) => (
              <div key={b.id} className="p-3 rounded-md border border-border/60 bg-background">
                <div className="w-full h-16 rounded bg-muted grid place-items-center overflow-hidden mb-2">
                  {b.logo_url ? (
                    <img src={b.logo_url} alt={`${b.name} logo`} className="w-full h-full object-contain" loading="lazy" />
                  ) : (
                    <span className="text-muted-foreground text-sm">{b.name}</span>
                  )}
                </div>
                <div className="text-sm text-center">{b.name}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
};

export default ProgressAchievements;
