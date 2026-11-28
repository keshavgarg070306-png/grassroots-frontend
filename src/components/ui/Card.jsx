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
    "bg-card text-card-foreground border border-border",
  well:
    "bg-card text-card-foreground border-t-2 border-t-foreground/40 border-x border-b border-border",
  outline:
    "bg-transparent text-card-foreground border border-border",
};

export function Card({ children, variant = "default", hover = false, className, onClick, ...props }) {
  return (
    <div
      className={cn("rounded-[4px] p-6 relative overflow-hidden transition-colors duration-150", variantClasses[variant] ?? variantClasses.default, className)}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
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
