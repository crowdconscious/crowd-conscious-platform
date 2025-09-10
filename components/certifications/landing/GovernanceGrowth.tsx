import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface GovernanceGrowthProps {
  certificationId?: string;
}

const GovernanceGrowth: React.FC<GovernanceGrowthProps> = ({ certificationId }) => {
  return (
    <section className="space-y-6">
      <Card className="border-border">
        <CardHeader><CardTitle>Stakeholder Directory</CardTitle></CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No stakeholders listed yet — add the core team to ensure transparency.</p>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader><CardTitle>Decision Log</CardTitle></CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No decisions recorded yet — votes and resolutions will appear here.</p>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader><CardTitle>Roadmap</CardTitle></CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No roadmap items yet — set goals and show the path ahead.</p>
          <div className="mt-3 text-sm">Example: Q1 2025 — Expand to 2 neighboring districts; Q2 2025 — Launch digital tracking dashboard.</div>
        </CardContent>
      </Card>
    </section>
  );
};

export default GovernanceGrowth;
