import React from "react";
import { Toaster as SonnerToaster } from "sonner";

/**
 * Toaster — wraps Sonner toast provider with Grassroots Radar theme.
 * Mount once at app root. Use toast() from "sonner" anywhere.
 *
 * Usage:
 *   import { toast } from "sonner";
 *   toast.success("Trial accepted!");
 *   toast.error("Something went wrong.");
 */
export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      expand={false}
      richColors
      theme="dark"
      toastOptions={{
        style: {
          background: "hsl(230, 22%, 8%)",
          border: "1px solid hsl(230, 15%, 18%)",
          color: "hsl(210, 20%, 98%)",
          fontFamily: "'Inter', 'Outfit', sans-serif",
          fontSize: "0.875rem",
          borderRadius: "0.75rem",
        },
        classNames: {
          success: "!border-[rgba(198,255,61,0.3)] !text-[#C6FF3D]",
          error:   "!border-[rgba(239,68,68,0.3)]",
          warning: "!border-[rgba(245,158,11,0.3)]",
        },
      }}
    />
  );
}

export { toast } from "sonner";
