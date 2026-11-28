import React from "react";
import { cn } from "../../lib/utils";

/**
 * Badge — compact status chip.
 * Variants: default (lime), secondary, outline, destructive, success, warning.
 * Options: dot indicator, icon slot.
 */
const variantClasses = {
  default:
    "bg-primary text-primary-foreground border border-primary/30",
  secondary:
    "bg-secondary text-secondary-foreground border border-border",
  outline:
    "bg-transparent text-foreground border border-border",
  destructive:
    "bg-destructive/15 text-destructive border border-destructive/30",
  success:
    "bg-success/15 text-success border border-success/30",
  warning:
    "bg-warning/15 text-warning border border-warning/30",
};

export function Badge({ children, variant = "default", dot = false, icon: Icon, className, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[4px]",
        "text-xs font-sans font-medium select-none",
        variantClasses[variant] ?? variantClasses.default,
        className
      )}
      {...props}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 bg-current" />}
      {Icon && <Icon size={12} />}
      {children}
    </span>
  );
}

export default Badge;
