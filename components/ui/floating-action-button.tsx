import * as React from "react"
import { Button, ButtonProps } from "./button"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface FABProps extends Omit<ButtonProps, 'variant' | 'size'> {
  icon: LucideIcon;
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
  ariaLabel: string;
}

export const FloatingActionButton: React.FC<FABProps> = ({
  icon: Icon,
  position = 'bottom-right',
  className,
  ariaLabel,
  ...props
}) => {
  const positionClasses = {
    'bottom-right': 'fixed bottom-6 right-6 mobile:bottom-4 mobile:right-4',
    'bottom-left': 'fixed bottom-6 left-6 mobile:bottom-4 mobile:left-4',
    'bottom-center': 'fixed bottom-6 left-1/2 transform -translate-x-1/2 mobile:bottom-4',
  };

  return (
    <Button
      variant="fab"
      size="fab"
      className={cn(
        positionClasses[position],
        "z-fab shadow-2xl animate-bounce-subtle",
        className
      )}
      aria-label={ariaLabel}
      {...props}
    >
      <Icon size={24} />
    </Button>
  );
};

export default FloatingActionButton;