import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Mock data for now
const revenueData = [
  { month: 'Jan', revenue: 0, commission: 0 },
  { month: 'Feb', revenue: 0, commission: 0 },
  { month: 'Mar', revenue: 0, commission: 0 },
  { month: 'Apr', revenue: 0, commission: 0 },
  { month: 'May', revenue: 0, commission: 0 },
  { month: 'Jun', revenue: 0, commission: 0 },
];

const RevenueChart: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Revenue</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="month" 
                className="text-muted-foreground"
              />
              <YAxis 
                className="text-muted-foreground"
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip 
                formatter={(value, name) => [`$${value}`, name === 'commission' ? 'Commission (15%)' : 'Total Revenue']}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))' 
                }}
              />
              <Bar 
                dataKey="revenue" 
                fill="hsl(var(--primary))" 
                name="Total Revenue"
                radius={[4, 4, 0, 0]}
              />
              <Bar 
                dataKey="commission" 
                fill="hsl(var(--secondary))" 
                name="Platform Commission"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 text-center">
          <p className="text-muted-foreground text-sm">
            Platform earns 15% commission on all transactions
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default RevenueChart;