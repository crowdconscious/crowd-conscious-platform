
import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-button text-sm font-medium transition-all duration-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 touch-manipulation [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-md hover:bg-primary/90 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0",
        destructive:
          "bg-destructive text-destructive-foreground shadow-md hover:bg-destructive/90 hover:-translate-y-0.5 hover:shadow-lg",
        outline:
          "border border-input bg-background/50 backdrop-blur-sm shadow-sm hover:bg-accent hover:text-accent-foreground hover:-translate-y-0.5 hover:shadow-md",
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/90 hover:-translate-y-0.5 hover:shadow-md",
        ghost: "hover:bg-accent hover:text-accent-foreground hover:-translate-y-0.5",
        link: "text-primary underline-offset-4 hover:underline",
        glass: "glass-effect text-foreground shadow-glass hover:bg-white/10 hover:-translate-y-0.5 hover:shadow-card-hover",
        fab: "bg-primary text-primary-foreground shadow-lg hover:shadow-xl rounded-full hover:-translate-y-1 hover:scale-105 active:scale-95",
        // Core values variants
        "clean-air": "bg-clean-air text-white shadow-md hover:bg-clean-air/90 hover:-translate-y-0.5",
        "clean-water": "bg-clean-water text-white shadow-md hover:bg-clean-water/90 hover:-translate-y-0.5",
        "safe-cities": "bg-safe-cities text-white shadow-md hover:bg-safe-cities/90 hover:-translate-y-0.5",
        "zero-waste": "bg-zero-waste text-white shadow-md hover:bg-zero-waste/90 hover:-translate-y-0.5",
        "fair-trade": "bg-fair-trade text-white shadow-md hover:bg-fair-trade/90 hover:-translate-y-0.5",
        // Keep existing for compatibility
        brand:
          "bg-gradient-to-r from-[hsl(var(--brand-start))] to-[hsl(var(--brand-end))] text-white shadow hover:opacity-90",
        brandOutline:
          "border border-[hsl(var(--brand-start))] text-[hsl(var(--brand-start))] bg-transparent hover:bg-[hsl(var(--brand-start))]/10",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-lg px-6 text-base",
        xl: "h-14 rounded-lg px-8 text-lg",
        icon: "h-10 w-10",
        fab: "h-fab w-fab",
        touch: "h-touch min-w-touch px-4", // Mobile touch target
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
