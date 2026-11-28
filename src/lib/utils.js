import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * cn() — Class Name utility.
 * Merges clsx conditional classes and resolves tailwind-merge conflicts
 * so that e.g. cn("px-2", "px-4") correctly results in "px-4".
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
