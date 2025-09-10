import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Building, 
  Award, 
  DollarSign, 
  TrendingUp, 
  ArrowUpRight,
  ArrowDownRight,
  Loader2
} from 'lucide-react';
import { usePlatformStats } from '@/hooks/usePlatformStats';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  description?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, trend, description }) => (
  <Card className="glass-effect animate-hover-lift">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">
        {title}
      </CardTitle>
      <div className="text-muted-foreground">
        {icon}
      </div>
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-foreground mb-1">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      {trend && (
        <div className="flex items-center space-x-1">
          {trend.isPositive ? (
            <ArrowUpRight className="h-3 w-3 text-success" />
          ) : (
            <ArrowDownRight className="h-3 w-3 text-error" />
          )}
          <Badge 
            variant={trend.isPositive ? "success" : "destructive"}
            className="text-xs"
          >
            {trend.value}%
          </Badge>
        </div>
      )}
      {description && (
        <p className="text-xs text-muted-foreground mt-1">
          {description}
        </p>
      )}
    </CardContent>
  </Card>
);

const PlatformStatsOverview: React.FC = () => {
  const { data: stats, isLoading, error } = usePlatformStats();

  if (isLoading) {
    return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="h-4 bg-muted rounded w-20"></div>
                <div className="h-4 w-4 bg-muted rounded"></div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-16 mb-2"></div>
              <div className="h-3 bg-muted rounded w-12"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <Card className="mb-6">
        <CardContent className="flex items-center justify-center p-6">
          <div className="text-center">
            <div className="text-error mb-2">
              <TrendingUp className="h-8 w-8 mx-auto" />
            </div>
            <p className="text-muted-foreground">Failed to load platform statistics</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard
        title="Total Communities"
        value={stats.totalCommunities}
        icon={<Building className="h-4 w-4" />}
        description="Published communities"
      />
      
      <StatCard
        title="Active Users"
        value={stats.activeUsers}
        icon={<Users className="h-4 w-4" />}
        description="Registered platform users"
      />
      
      <StatCard
        title="Verified Brands"
        value={stats.verifiedBrands}
        icon={<Award className="h-4 w-4" />}
        description="Conscious verified brands"
      />
      
      <StatCard
        title="Monthly Revenue"
        value={`$${stats.monthlyRevenue.toLocaleString()}`}
        icon={<DollarSign className="h-4 w-4" />}
        description="Current month total"
      />
    </div>
  );
};

export default PlatformStatsOverview;