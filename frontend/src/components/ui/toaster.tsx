"use client";

/**
 * Toaster Component Placeholder
 * 
 * This is a placeholder for the shadcn/ui toast component.
 * To add the real component, run:
 * 
 * npx shadcn-ui@latest add toast
 * 
 * This will create the proper toast components in your project.
 */

import { useUIStore } from "@/stores/ui-store";
import { Cross, X } from "lucide-react";
import { useEffect } from "react";

export function Toaster() {
  const { toasts, removeToast } = useUIStore();

  useEffect(() => {
    // Auto-remove toasts after 5 seconds
    toasts.forEach((toast) => {
      const timer = setTimeout(() => {
        removeToast(toast.id);
      }, 3000);
      return () => clearTimeout(timer);
    });
  }, [toasts, removeToast]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            animate-slide-in-from-bottom rounded-lg border px-3 py-2 shadow-lg
            ${
              toast.variant === "destructive"
                ? "border-red-200 bg-red-50 text-red-900"
                : toast.variant === "success"
                ? "border-green-200 bg-green-50 text-green-900"
                : "border-border bg-background text-foreground"
            }
          `}
        >
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <p className="font-semibold text-xs">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs opacity-90">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-current opacity-50 hover:opacity-100"
            >
              <X className="size-3.5"/>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// Helper hook to use toast
export function useToast() {
  const { addToast } = useUIStore();

  return {
    toast: (props: { title: string; description?: string; variant?: "default" | "destructive" | "success" }) => {
      addToast(props);
    },
  };
}
