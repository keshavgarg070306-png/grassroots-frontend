import React from "react";
import { ShieldCheck } from "lucide-react";
import { cn } from "../../lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/Tooltip";

/**
 * VerifiedBadge — Scout-verified or academy-certified indicator.
 * Shows a lime shield-check icon with an accessible tooltip.
 *
 * Props:
 *   label   — tooltip text (default: "Scout Verified")
 *   size    — "sm" | "md" | "lg"
 *   className
 */
export function VerifiedBadge({ label = "Scout Verified", size = "md", className }) {
  const iconSize = { sm: 12, md: 14, lg: 18 }[size] ?? 14;
  const containerClass = {
    sm: "w-5 h-5",
    md: "w-6 h-6",
    lg: "w-8 h-8",
  }[size];

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          aria-label={label}
          className={cn(
            "inline-flex items-center justify-center rounded-full flex-shrink-0",
            "bg-primary/15 border border-primary/35",
            "text-primary cursor-help",
            "transition-all duration-150 hover:bg-primary/25",
            containerClass,
            className
          )}
        >
          <ShieldCheck size={iconSize} strokeWidth={2.5} />
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export default VerifiedBadge;
