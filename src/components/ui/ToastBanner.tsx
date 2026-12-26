"use client";

import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import { useNexusStore } from "@/store/useNexusStore";

export function ToastBanner() {
  const toast = useNexusStore((s) => s.toast);
  const clearToast = useNexusStore((s) => s.clearToast);

  if (!toast) return null;

  const Icon =
    toast.type === "success"
      ? CheckCircle2
      : toast.type === "warning"
        ? AlertTriangle
        : Info;

  const accentClass =
    toast.type === "success"
      ? "border-nexus-success/40 text-nexus-success"
      : toast.type === "warning"
        ? "border-nexus-warning/40 text-nexus-warning"
        : "border-nexus-accent/40 text-nexus-accent";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-2.5 bg-nexus-elevated border border-nexus-borderStrong shadow-xl rounded-sm max-w-sm"
    >
      <Icon className={`w-4 h-4 shrink-0 ${accentClass}`} />
      <span className="text-xs text-nexus-text">{toast.message}</span>
      <button
        type="button"
        onClick={clearToast}
        aria-label="Dismiss notification"
        className="text-nexus-dim hover:text-nexus-text ml-1"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
