import React from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";
import { buttonTapVariants } from "../../motion/variants";

/**
 * Button — primary interactive element.
 * Variants: default (lime fill), secondary, outline, ghost, destructive, success.
 * Sizes: sm, md, lg.
 * Supports: loading spinner, icon slot, asChild-compatible disabled states.
 */
const variantClasses = {
  default:
    "bg-primary text-primary-foreground shadow hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
  secondary:
    "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border",
  outline:
    "border border-border bg-transparent text-foreground hover:border-primary hover:text-primary hover:bg-primary/10",
  ghost:
    "bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted",
  destructive:
    "bg-destructive/10 text-destructive border border-destructive/30 hover:bg-destructive/20",
  success:
    "bg-success/10 text-success border border-success/30 hover:bg-success/20",
};

const sizeClasses = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-sm",
  md: "h-10 px-4 text-sm gap-2 rounded-md",
  lg: "h-12 px-6 text-base gap-2.5 rounded-lg",
};

export function Button({
  children,
  variant = "default",
  size = "md",
  className,
  loading = false,
  disabled = false,
  icon: Icon,
  type = "button",
  onClick,
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      whileTap={isDisabled ? undefined : buttonTapVariants.tap}
      className={cn(
        "inline-flex items-center justify-center font-heading font-semibold tracking-wide",
        "transition-all duration-200 cursor-pointer select-none",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
        variantClasses[variant] ?? variantClasses.default,
        sizeClasses[size] ?? sizeClasses.md,
        className
      )}
      {...props}
    >
      {loading ? (
        <span className="inline-block w-4 h-4 border-2 border-current border-r-transparent rounded-full animate-spin" />
      ) : Icon ? (
        <Icon size={size === "sm" ? 14 : size === "lg" ? 20 : 16} />
      ) : null}
      {children}
    </motion.button>
  );
}

export default Button;
