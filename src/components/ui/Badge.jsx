import React from "react";
import { cn } from "../../lib/utils";

/**
 * Badge — compact status chip.
 * Variants: default (lime), secondary, outline, destructive, success, warning.
 * Options: dot indicator, icon slot.
 */
const variantClasses = {
  default:
    "bg-primary/10 text-primary border border-primary/25 shadow-[0_0_12px_var(--gr-accent-dim)]",
  secondary:
    "bg-secondary text-secondary-foreground border border-border",
  outline:
    "bg-transparent text-foreground border border-border",
  destructive:
    "bg-destructive/10 text-destructive border border-destructive/30",
  success:
    "bg-success/10 text-success border border-success/30",
  warning:
    "bg-warning/10 text-warning border border-warning/30",
  cyan:
    "bg-[#00d0ff]/10 text-[#00d0ff] border border-[#00d0ff]/30",
  amber:
    "bg-[#ffb020]/10 text-[#ffb020] border border-[#ffb020]/30",
};

const dotColors = {
  default: "bg-primary",
  secondary: "bg-muted-foreground",
  outline: "bg-foreground",
  destructive: "bg-destructive",
  success: "bg-success",
  warning: "bg-warning",
  cyan: "bg-[#00d0ff]",
  amber: "bg-[#ffb020]",
};

export function Badge({ children, variant = "default", dot = false, icon: Icon, className, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full",
        "text-[11px] font-mono font-bold tracking-wider uppercase select-none",
        variantClasses[variant] ?? variantClasses.default,
        className
      )}
      {...props}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", dotColors[variant])} />}
      {Icon && <Icon size={12} />}
      {children}
    </span>
  );
}

export default Badge;
