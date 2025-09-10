import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';

const ValueTracker: React.FC<{ co2: number; waste: number; members: number }> = ({ co2, waste, members }) => {
  const data = [
    { month: 'Jan', co2: 400, waste: 600, members: 50 },
    { month: 'Mar', co2: 2000, waste: 2500, members: 120 },
    { month: 'Jun', co2: 6000, waste: 9000, members: 220 },
    { month: 'Sep', co2: 10000, waste: 15000, members: 300 },
    { month: 'Dec', co2, waste, members },
  ];

  return (
    <section className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Measuring Our Impact</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">These metrics are updated regularly to reflect our collective progress.</p>
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="rounded-md border border-border/60 p-4"><div className="text-sm text-muted-foreground">CO₂ Saved</div><div className="text-2xl font-semibold">{co2.toLocaleString()} kg</div></div>
            <div className="rounded-md border border-border/60 p-4"><div className="text-sm text-muted-foreground">Waste Diverted</div><div className="text-2xl font-semibold">{waste.toLocaleString()} kg</div></div>
            <div className="rounded-md border border-border/60 p-4"><div className="text-sm text-muted-foreground">Community Members</div><div className="text-2xl font-semibold">{members.toLocaleString()}</div></div>
          </div>

          <ChartContainer config={{ co2: { label: 'CO₂ Saved', color: 'hsl(var(--primary))' }, waste: { label: 'Waste Diverted', color: 'hsl(var(--secondary))' } }}>
            <AreaChart data={data} margin={{ left: 12, right: 12 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis tickLine={false} axisLine={false} />
              <Tooltip cursor={false} />
              <Area dataKey="co2" type="monotone" fill="var(--color-co2)" stroke="var(--color-co2)" fillOpacity={0.2} />
              <Area dataKey="waste" type="monotone" fill="var(--color-waste)" stroke="var(--color-waste)" fillOpacity={0.2} />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </section>
  );
};

export default ValueTracker;
