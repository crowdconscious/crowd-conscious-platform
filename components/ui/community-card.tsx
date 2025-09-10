import * as React from "react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./card"
import { Button } from "./button"
import { Badge } from "./badge"
import { Progress } from "./progress"
import { cn } from "@/lib/utils"
import { Users, Leaf, Droplets, Shield, Recycle, Heart } from "lucide-react"

interface CoreValue {
  type: 'clean-air' | 'clean-water' | 'safe-cities' | 'zero-waste' | 'fair-trade';
  label: string;
}

interface CommunityCardProps {
  id: string;
  name: string;
  heroImage?: string;
  memberCount: number;
  coreValues: CoreValue[];
  treasury: {
    current: number;
    goal: number;
    currency?: string;
  };
  className?: string;
  onJoin?: (id: string) => void;
  onView?: (id: string) => void;
  joined?: boolean;
}

const coreValueConfig = {
  'clean-air': { icon: Leaf, color: 'clean-air', label: 'Clean Air' },
  'clean-water': { icon: Droplets, color: 'clean-water', label: 'Clean Water' },
  'safe-cities': { icon: Shield, color: 'safe-cities', label: 'Safe Cities' },
  'zero-waste': { icon: Recycle, color: 'zero-waste', label: 'Zero Waste' },
  'fair-trade': { icon: Heart, color: 'fair-trade', label: 'Fair Trade' },
};

export function CommunityCard({
  id,
  name,
  heroImage,
  memberCount,
  coreValues,
  treasury,
  className,
  onJoin,
  onView,
  joined = false,
}: CommunityCardProps) {
  const fundingProgress = (treasury.current / treasury.goal) * 100;
  const currency = treasury.currency || '$';

  return (
    <Card className={cn("overflow-hidden group animate-stagger-1", className)}>
      {/* Hero Image with Gradient Overlay */}
      <div className="relative h-32 mobile:h-40 overflow-hidden">
        {heroImage ? (
          <img 
            src={heroImage}
            alt={`${name} community`}
            className="w-full h-full object-cover transition-transform duration-slow group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/40" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        
        {/* Member Count Badge */}
        <div className="absolute top-3 right-3">
          <Badge variant="secondary" className="glass-effect text-xs">
            <Users size={12} className="mr-1" />
            {memberCount.toLocaleString()}
          </Badge>
        </div>
      </div>

      <CardHeader className="pb-3">
        <CardTitle className="line-clamp-2">{name}</CardTitle>
        
        {/* Core Values Badges */}
        <div className="flex flex-wrap gap-1.5 mt-2">
          {coreValues.slice(0, 3).map((value, index) => {
            const config = coreValueConfig[value.type];
            const Icon = config.icon;
            
            return (
              <Badge
                key={value.type}
                variant="outline"
                className={cn(
                  "text-xs px-2 py-1 border-white/20",
                  `bg-${config.color}/10 text-${config.color} animate-stagger-${index + 2}`
                )}
              >
                <Icon size={10} className="mr-1" />
                {config.label}
              </Badge>
            );
          })}
          {coreValues.length > 3 && (
            <Badge variant="outline" className="text-xs px-2 py-1 border-white/20">
              +{coreValues.length - 3}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        {/* Treasury Progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Community Treasury</span>
            <span className="font-medium">
              {currency}{treasury.current.toLocaleString()} / {currency}{treasury.goal.toLocaleString()}
            </span>
          </div>
          <Progress 
            value={fundingProgress} 
            className="h-2 bg-white/10"
          />
          <div className="text-xs text-muted-foreground">
            {fundingProgress.toFixed(1)}% funded
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-0 gap-2">
        <Button
          variant={joined ? "secondary" : "default"}
          size="sm"
          className="flex-1 touch-manipulation"
          onClick={() => onJoin?.(id)}
        >
          {joined ? 'Joined' : 'Join Community'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="touch-manipulation"
          onClick={() => onView?.(id)}
        >
          View
        </Button>
      </CardFooter>
    </Card>
  );
}

export default CommunityCard;