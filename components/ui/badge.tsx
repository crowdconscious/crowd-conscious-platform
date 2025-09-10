
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-3 py-1.5 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 select-none",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground border-2 border-primary shadow-sm hover:bg-primary/90 hover:shadow-md",
        secondary:
          "bg-secondary text-secondary-foreground border-2 border-secondary shadow-sm hover:bg-secondary/90 hover:shadow-md",
        destructive:
          "bg-destructive text-destructive-foreground border-2 border-destructive shadow-sm hover:bg-destructive/90 hover:shadow-md",
        outline: 
          "text-high-contrast border-2 border-border bg-background hover:bg-muted/50",
        success: 
          "bg-green-600 text-white border-2 border-green-600 shadow-sm hover:bg-green-700 hover:shadow-md dark:bg-green-500 dark:border-green-500 dark:text-black dark:hover:bg-green-400",
        warning: 
          "bg-amber-600 text-white border-2 border-amber-600 shadow-sm hover:bg-amber-700 hover:shadow-md dark:bg-amber-500 dark:border-amber-500 dark:text-black dark:hover:bg-amber-400",
        glass: 
          "border-2 border-white/30 bg-white/20 text-high-contrast backdrop-blur-sm hover:bg-white/30",
        
        // WCAG AA+ Compliant Core Values Badges (7:1+ contrast)
        "clean-air": "badge-clean-air",
        "clean-water": "badge-clean-water", 
        "safe-cities": "badge-safe-cities",
        "zero-waste": "badge-zero-waste",
        "fair-trade": "badge-fair-trade",
      },
      size: {
        default: "px-3 py-1.5 text-sm",
        sm: "px-2.5 py-1 text-xs",
        lg: "px-4 py-2 text-base",
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <div 
      className={cn(badgeVariants({ variant, size }), className)} 
      role="status"
      aria-label={`Badge: ${variant || 'default'}`}
      {...props} 
    />
  )
}

// Core Values Badge Helper Component
interface CoreValueBadgeProps extends Omit<BadgeProps, 'variant'> {
  coreValue: 'clean_air' | 'clean_water' | 'safe_cities' | 'zero_waste' | 'fair_trade';
  children?: React.ReactNode;
}

function CoreValueBadge({ coreValue, children, ...props }: CoreValueBadgeProps) {
  const variantMap = {
    clean_air: 'clean-air',
    clean_water: 'clean-water', 
    safe_cities: 'safe-cities',
    zero_waste: 'zero-waste',
    fair_trade: 'fair-trade',
  } as const;

  const labelMap = {
    clean_air: 'Clean Air',
    clean_water: 'Clean Water',
    safe_cities: 'Safe Cities', 
    zero_waste: 'Zero Waste',
    fair_trade: 'Fair Trade',
  } as const;

  return (
    <Badge 
      variant={variantMap[coreValue]} 
      aria-label={`Core Value: ${labelMap[coreValue]}`}
      {...props}
    >
      {children || labelMap[coreValue]}
    </Badge>
  );
}

export { Badge, badgeVariants, CoreValueBadge }
