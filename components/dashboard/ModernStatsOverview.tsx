import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, Target, Users, Zap, Sparkles } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface Stat {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ComponentType<any>;
  color: string;
  description?: string;
  trend?: string;
  usage?: string;
}

interface ModernStatsOverviewProps {
  impactScore: number;
  stats: Stat[];
  isPro: boolean;
}

const ModernStatsOverview: React.FC<ModernStatsOverviewProps> = ({
  impactScore,
  stats,
  isPro
}) => {
  const [showDetails, setShowDetails] = useState(false);
  
  // Get hero metric (Community Impact) and other stats
  const heroStat = stats.find(stat => stat.title.includes('Community Impact')) || stats[0];
  const otherStats = stats.filter(stat => stat !== heroStat).slice(0, 2);
  
  const impactPercentage = Math.min((impactScore / 1000) * 100, 100);

  return (
    <div className="space-y-6 animate-stagger-1">
      {/* Hero Impact Card */}
      <Card className="relative overflow-hidden backdrop-blur-md bg-white/5 border border-white/10 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
        <CardContent className="p-8">
          <div className="flex flex-col lg:flex-row items-center justify-between space-y-6 lg:space-y-0">
            <div className="text-center lg:text-left space-y-3">
              <div className="flex items-center justify-center lg:justify-start space-x-2">
                <Target className="w-6 h-6 text-primary" />
                <h3 className="text-2xl font-heading font-medium text-foreground">
                  Community Impact
                </h3>
              </div>
              <div className="space-y-2">
                <p className="text-4xl lg:text-5xl font-bold text-primary">
                  {impactScore}
                </p>
                <p className="text-sm text-muted-foreground/70">
                  Your sustainability impact score
                </p>
              </div>
            </div>
            
            {/* Circular progress indicator */}
            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gradient-to-r from-primary/20 to-accent/20 flex items-center justify-center">
                <div className="w-24 h-24 rounded-full bg-background/20 backdrop-blur-sm flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">{Math.round(impactPercentage)}%</p>
                    <p className="text-xs text-muted-foreground">Progress</p>
                  </div>
                </div>
              </div>
              <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-primary animate-pulse" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-stagger-2">
        {otherStats.map((stat, index) => (
          <Card 
            key={index} 
            className="backdrop-blur-md bg-white/5 border border-white/10 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-sm text-muted-foreground/70">{stat.subtitle}</p>
                  {stat.usage && (
                    <div className="space-y-1">
                      <p className="text-xs text-primary">{stat.usage}</p>
                      <Progress value={75} className="h-1" />
                    </div>
                  )}
                </div>
                <div className={`p-3 rounded-full ${stat.color} bg-opacity-20`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* View Details Toggle */}
      {stats.length > 3 && (
        <div className="flex justify-center animate-stagger-3">
          <Button
            variant="ghost"
            onClick={() => setShowDetails(!showDetails)}
            className="backdrop-blur-md bg-white/5 border border-white/10 hover:bg-white/10 text-foreground"
          >
            {showDetails ? (
              <>
                <ChevronUp className="w-4 h-4 mr-2" />
                Hide Details
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4 mr-2" />
                View Details
              </>
            )}
          </Button>
        </div>
      )}

      {/* Detailed Stats (Collapsible) */}
      {showDetails && stats.length > 3 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
          {stats.slice(2).map((stat, index) => (
            <Card 
              key={index} 
              className="backdrop-blur-md bg-white/5 border border-white/10 shadow-lg"
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1 flex-1">
                    <p className="text-xs font-medium text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-xs text-muted-foreground/70">{stat.subtitle}</p>
                    {stat.description && (
                      <p className="text-xs text-primary">{stat.description}</p>
                    )}
                  </div>
                  <div className={`p-2 rounded-lg ${stat.color} bg-opacity-20`}>
                    <stat.icon className="w-4 h-4 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ModernStatsOverview;