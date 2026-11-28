import React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn } from "../../lib/utils";

/**
 * Avatar — headless avatar with image load states and initials fallback.
 * Composed from Radix UI Avatar primitives.
 *
 * Usage:
 *   <Avatar><AvatarImage src={url} alt="name" /><AvatarFallback>KG</AvatarFallback></Avatar>
 */
export function Avatar({ className, size = "md", ...props }) {
  const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-14 w-14 text-base",
    xl: "h-20 w-20 text-xl",
  };
  return (
    <AvatarPrimitive.Root
      className={cn(
        "relative flex shrink-0 overflow-hidden rounded-full",
        sizeClasses[size] ?? sizeClasses.md,
        className
      )}
      {...props}
    />
  );
}

export function AvatarImage({ className, ...props }) {
  return (
    <AvatarPrimitive.Image
      className={cn("aspect-square h-full w-full object-cover", className)}
      {...props}
    />
  );
}

export function AvatarFallback({ className, ...props }) {
  return (
    <AvatarPrimitive.Fallback
      className={cn(
        "flex h-full w-full items-center justify-center rounded-full",
        "bg-primary/15 text-primary font-heading font-semibold tracking-wide",
        className
      )}
      {...props}
    />
  );
}
