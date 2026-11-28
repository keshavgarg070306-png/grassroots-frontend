import React from "react";
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";
import { cardHoverVariants } from "../../motion/variants";

/**
 * Card — compound surface component.
 * Sub-components: CardHeader, CardTitle, CardDescription, CardContent, CardFooter.
 * Variants: default (solid), glass, glow, outline.
 */
const variantClasses = {
  default:
    "bg-card text-card-foreground border border-border shadow-sm",
  glass:
    "bg-[var(--gr-glass-bg)] text-card-foreground backdrop-blur-xl border border-[var(--gr-glass-border)] shadow-lg",
  glow:
    "bg-card text-card-foreground border border-primary/35 shadow-[0_0_24px_var(--gr-accent-dim)]",
  outline:
    "bg-transparent text-card-foreground border border-border hover:border-primary/50",
};

export function Card({ children, variant = "default", hover = true, className, onClick, ...props }) {
  const Component = hover ? motion.div : "div";
  const motionProps = hover
    ? { variants: cardHoverVariants, initial: "rest", whileHover: "hover" }
    : {};

  return (
    <Component
      className={cn("rounded-xl p-6 relative overflow-hidden transition-all duration-200", variantClasses[variant], className)}
      onClick={onClick}
      {...motionProps}
      {...props}
    >
      {children}
    </Component>
  );
}

export function CardHeader({ children, className, ...props }) {
  return (
    <div className={cn("flex flex-col gap-1.5 pb-4", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className, ...props }) {
  return (
    <h3 className={cn("font-heading font-semibold text-lg leading-snug text-foreground", className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className, ...props }) {
  return (
    <p className={cn("text-sm text-muted-foreground leading-relaxed", className)} {...props}>
      {children}
    </p>
  );
}

export function CardContent({ children, className, ...props }) {
  return (
    <div className={cn("", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className, ...props }) {
  return (
    <div className={cn("flex items-center pt-4 border-t border-border", className)} {...props}>
      {children}
    </div>
  );
}

export default Card;
