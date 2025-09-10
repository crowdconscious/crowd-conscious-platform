import React from 'react';
import { AlertTriangle, CheckCircle, Clock, TrendingUp, RefreshCw } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface ErrorStats {
  total_errors: number;
  critical_errors: number;
  resolved_errors: number;
  most_common_error: string;
}

interface ErrorLog {
  id: string;
  error_message: string;
  error_stack?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  url?: string;
  resolved: boolean;
  user_id?: string;
}

const ErrorDashboard = () => {
  const { user } = useAuth();

  // Fetch error statistics
  const { data: errorStats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['error-stats'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_error_stats');
      if (error) throw error;
      return data[0] as ErrorStats;
    },
    enabled: !!user,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch recent error logs
  const { data: errorLogs = [], isLoading: logsLoading, refetch: refetchLogs } = useQuery({
    queryKey: ['error-logs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('error_logs')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(20);
      if (error) throw error;
      return data as ErrorLog[];
    },
    enabled: !!user,
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'high': return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'medium': return <Clock className="w-4 h-4 text-secondary" />;
      case 'low': return <CheckCircle className="w-4 h-4 text-muted-foreground" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const handleRefresh = () => {
    refetchStats();
    refetchLogs();
  };

  if (statsLoading || logsLoading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Error Monitoring Dashboard</h2>
        <Button onClick={handleRefresh} variant="outline" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Error Statistics */}
      {errorStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Errors</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{errorStats.total_errors}</div>
              <p className="text-xs text-muted-foreground">Last 7 days</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Critical Errors</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{errorStats.critical_errors}</div>
              <p className="text-xs text-muted-foreground">Require immediate attention</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Resolved</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">{errorStats.resolved_errors}</div>
              <p className="text-xs text-muted-foreground">
                {errorStats.total_errors > 0 
                  ? `${Math.round((errorStats.resolved_errors / errorStats.total_errors) * 100)}% resolution rate`
                  : 'No errors to resolve'
                }
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Most Common</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium truncate" title={errorStats.most_common_error}>
                {errorStats.most_common_error || 'No errors'}
              </div>
              <p className="text-xs text-muted-foreground">Top error type</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Recent Error Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Error Logs</CardTitle>
        </CardHeader>
        <CardContent>
          {errorLogs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
              <p>No recent errors found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {errorLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start space-x-4 p-4 border rounded-lg"
                >
                  <div className="flex-shrink-0 mt-1">
                    {getSeverityIcon(log.severity)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium truncate">
                        {log.error_message}
                      </p>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getSeverityColor(log.severity) as any}>
                          {log.severity}
                        </Badge>
                        {log.resolved && (
                          <Badge variant="outline" className="text-green-500">
                            Resolved
                          </Badge>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(log.timestamp).toLocaleString()}
                      {log.url && (
                        <span className="ml-2">
                          • <span className="font-mono">{new URL(log.url).pathname}</span>
                        </span>
                      )}
                    </p>
                    {log.error_stack && (
                      <details className="mt-2">
                        <summary className="text-xs cursor-pointer text-muted-foreground hover:text-foreground">
                          Show stack trace
                        </summary>
                        <pre className="mt-2 p-2 bg-muted rounded text-xs overflow-x-auto">
                          {log.error_stack}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ErrorDashboard;