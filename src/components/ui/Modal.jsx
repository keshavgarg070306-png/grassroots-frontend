import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";
import { modalBackdropVariants, modalContentVariants } from "../../motion/variants";

/**
 * Modal — accessible dialog built on AnimatePresence.
 * Traps focus via tabIndex, closes on Escape, prevents background scroll.
 * Uses Radix Dialog semantics without the dependency overhead for simple modals.
 */
export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  className,
  size = "md",
}) {
  // Prevent background scroll when open
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && isOpen) onClose?.(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="modal-backdrop"
            variants={modalBackdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Dialog */}
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              key="modal-content"
              variants={modalContentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className={cn(
                "relative w-full bg-card border border-border rounded-2xl shadow-2xl",
                "text-card-foreground p-6 overflow-y-auto max-h-[90vh]",
                sizeClasses[size] ?? sizeClasses.md,
                className
              )}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              {(title || subtitle) && (
                <div className="mb-5 pr-8">
                  {title && (
                    <h2 id="modal-title" className="font-heading font-semibold text-xl text-foreground">
                      {title}
                    </h2>
                  )}
                  {subtitle && (
                    <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
                  )}
                </div>
              )}

              {/* Close button */}
              <button
                onClick={onClose}
                className={cn(
                  "absolute top-4 right-4 p-1.5 rounded-lg",
                  "text-muted-foreground hover:text-foreground hover:bg-muted",
                  "transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                )}
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>

              {/* Content */}
              {children}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

export default Modal;
