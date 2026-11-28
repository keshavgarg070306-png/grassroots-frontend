import React from "react";
import { cn } from "../../lib/utils";

/**
 * Input — styled text input with label, icon, and error states.
 * Uses HSL design tokens; adapts to dark and heritage themes.
 */
export function Label({ children, htmlFor, className, ...props }) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn(
        "block text-sm font-medium text-foreground mb-1.5 leading-none",
        className
      )}
      {...props}
    >
      {children}
    </label>
  );
}

export function Input({ label, id, icon: Icon, error, className, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && <Label htmlFor={inputId}>{label}</Label>}
      <div className="relative flex items-center">
        {Icon && (
          <span className="absolute left-3 text-muted-foreground pointer-events-none">
            <Icon size={16} />
          </span>
        )}
        <input
          id={inputId}
          className={cn(
            "flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm",
            "text-foreground placeholder:text-muted-foreground",
            "transition-colors duration-150",
            "focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-ring",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-destructive focus-visible:ring-destructive",
            Icon && "pl-9",
            className
          )}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-destructive mt-0.5">{error}</p>
      )}
    </div>
  );
}

export function Select({ label, id, options = [], error, className, ...props }) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && <Label htmlFor={selectId}>{label}</Label>}
      <select
        id={selectId}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-card px-3 py-2 text-sm",
          "text-foreground",
          "transition-colors duration-150",
          "focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-ring",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error && "border-destructive",
          className
        )}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-destructive mt-0.5">{error}</p>}
    </div>
  );
}

export default Input;
