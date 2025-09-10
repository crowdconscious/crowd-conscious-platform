import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartContainer } from '@/components/ui/chart';
import { DollarSign, TrendingUp, ArrowRight, Calendar } from 'lucide-react';
import { usePlatformStats, Transaction } from '@/hooks/usePlatformStats';
import { format } from 'date-fns';

const TransactionRow: React.FC<{ transaction: Transaction }> = ({ transaction }) => (
  <div className="flex items-center justify-between py-3 px-4 hover:bg-muted/50 rounded-lg transition-colors">
    <div className="flex items-center space-x-3">
      <div className="flex-1">
        <div className="flex items-center space-x-2">
          <span className="font-medium text-foreground">{transaction.brand_name}</span>
          <ArrowRight className="h-3 w-3 text-muted-foreground" />
          <span className="text-muted-foreground">{transaction.community_name}</span>
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          {format(new Date(transaction.created_at), 'MMM dd, yyyy')}
        </div>
      </div>
    </div>
    <div className="text-right">
      <div className="font-medium text-foreground">
        ${transaction.commission.toFixed(2)}
      </div>
      <div className="text-xs text-muted-foreground">
        from ${transaction.amount.toFixed(2)}
      </div>
    </div>
  </div>
);

const CommissionTracker: React.FC = () => {
  const { data: stats, isLoading } = usePlatformStats();

  if (isLoading || !stats) {
    return (
      <Card className="animate-pulse">
        <CardHeader>
          <div className="h-6 bg-muted rounded w-48"></div>
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-muted rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex justify-between">
                <div className="h-4 bg-muted rounded w-32"></div>
                <div className="h-4 bg-muted rounded w-16"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const chartData = stats.commissionData.map(point => ({
    date: format(new Date(point.date), 'MMM dd'),
    commission: point.commission,
    transactions: point.transactions
  }));

  return (
    <Card className="glass-effect animate-hover-lift">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <DollarSign className="h-5 w-5 text-primary" />
            <CardTitle>Platform Commissions (15%)</CardTitle>
          </div>
          <Badge variant="secondary" className="flex items-center space-x-1">
            <TrendingUp className="h-3 w-3" />
            <span>Total: ${stats.totalCommissions.toLocaleString()}</span>
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Commission Chart */}
        <ChartContainer className="h-64 mb-6">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="date" 
                className="text-xs"
                stroke="hsl(var(--muted-foreground))"
              />
              <YAxis 
                className="text-xs"
                stroke="hsl(var(--muted-foreground))"
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  color: 'hsl(var(--card-foreground))'
                }}
                formatter={(value: number, name: string) => [
                  name === 'commission' ? `$${value.toFixed(2)}` : value,
                  name === 'commission' ? 'Commission' : 'Transactions'
                ]}
              />
              <Line
                type="monotone"
                dataKey="commission"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--primary))', strokeWidth: 0, r: 4 }}
                activeDot={{ r: 6, fill: 'hsl(var(--primary))' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>

        {/* Recent Transactions */}
        <div className="space-y-1">
          <div className="flex items-center space-x-2 mb-4">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <h3 className="font-medium text-foreground">Recent Transactions</h3>
          </div>
          
          {stats.recentTransactions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <DollarSign className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No recent transactions</p>
            </div>
          ) : (
            <div className="space-y-1 max-h-64 overflow-y-auto">
              {stats.recentTransactions.map((transaction) => (
                <TransactionRow key={transaction.id} transaction={transaction} />
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default CommissionTracker;