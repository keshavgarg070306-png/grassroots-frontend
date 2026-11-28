import React from "react";
import { cn } from "../../lib/utils";

/**
 * Skeleton — shimmering loading placeholder.
 * Types: default line, card, avatar, text, chart.
 */
export function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-muted",
        className
      )}
      {...props}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-4">
      <div className="flex items-center gap-3">
        <Skeleton className="w-12 h-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-5/6" />
      <Skeleton className="h-3 w-4/6" />
      <div className="flex gap-2 pt-2">
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
    </div>
  );
}

export function SkeletonAvatar({ size = "md" }) {
  const sizeClass = { sm: "w-8 h-8", md: "w-10 h-10", lg: "w-16 h-16" }[size] ?? "w-10 h-10";
  return <Skeleton className={cn("rounded-full", sizeClass)} />;
}

export default Skeleton;
