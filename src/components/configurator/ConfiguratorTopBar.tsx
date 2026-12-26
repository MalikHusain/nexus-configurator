"use client";

import { useState } from "react";
import {
  Undo2,
  Redo2,
  RotateCcw,
  Sun,
  Moon,
  Sparkles,
  Grid3X3,
  Box,
  Compass,
  Share2,
  Bookmark,
  ShoppingBag,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { CameraPresetId, useNexusStore } from "@/store/useNexusStore";
import { encodeWorkspaceConfig } from "@/lib/engine/serialization";
import { formatCurrency } from "@/lib/engine/pricing";
import { CompatibilityIssue, PricingBreakdown } from "@/types/nexus";

const CAMERA_OPTIONS: Array<{ id: CameraPresetId; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "cockpit", label: "Cockpit" },
  { id: "desk", label: "Surface" },
  { id: "pc", label: "PC Rig" },
  { id: "audio", label: "Audio" },
  { id: "top", label: "Top" },
];

interface ConfiguratorTopBarProps {
  issues: CompatibilityIssue[];
  pricing: PricingBreakdown;
  onScrollToIssues: () => void;
}

export function ConfiguratorTopBar({
  issues,
  pricing,
  onScrollToIssues,
}: ConfiguratorTopBarProps) {
  const workspace = useNexusStore((s) => s.workspace);
  const pastCount = useNexusStore((s) => s.past.length);
  const futureCount = useNexusStore((s) => s.future.length);
  const activeCameraPreset = useNexusStore((s) => s.activeCameraPreset);
  const viewMode = useNexusStore((s) => s.viewMode);
  const snapToGrid = useNexusStore((s) => s.snapToGrid);

  const setWorkspaceName = useNexusStore((s) => s.setWorkspaceName);
  const setCameraPreset = useNexusStore((s) => s.setCameraPreset);
  const setViewMode = useNexusStore((s) => s.setViewMode);
  const setSnapToGrid = useNexusStore((s) => s.setSnapToGrid);
  const setLightingMode = useNexusStore((s) => s.setLightingMode);
  const undo = useNexusStore((s) => s.undo);
  const redo = useNexusStore((s) => s.redo);
  const resetWorkspace = useNexusStore((s) => s.resetWorkspace);
  const saveCurrentConfiguration = useNexusStore((s) => s.saveCurrentConfiguration);
  const addCurrentSetupToCart = useNexusStore((s) => s.addCurrentSetupToCart);
  const showToast = useNexusStore((s) => s.showToast);

  const [editingName, setEditingName] = useState(false);

  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warnCount = issues.filter((i) => i.severity === "warning").length;

  const handleShare = async () => {
    const encoded = encodeWorkspaceConfig(workspace);
    const url = `${window.location.origin}/configurator?cfg=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast("Shareable 3D configuration URL copied to clipboard", "success");
    } catch {
      window.history.replaceState(null, "", `?cfg=${encoded}`);
      showToast("Updated browser URL with shareable configuration", "info");
    }
  };

  return (
    <div className="border-b border-nexus-border bg-nexus-surface px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 z-20">
      {/* Left: Setup name + Undo/Redo/Reset */}
      <div className="flex items-center gap-2 min-w-0">
        {editingName ? (
          <input
            type="text"
            autoFocus
            value={workspace.name}
            onChange={(e) => setWorkspaceName(e.target.value)}
            onBlur={() => setEditingName(false)}
            onKeyDown={(e) => e.key === "Enter" && setEditingName(false)}
            className="bg-nexus-bg border border-nexus-accent px-2 py-1 text-xs font-medium text-nexus-text rounded-sm outline-none w-48"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditingName(true)}
            title="Click to rename configuration"
            className="text-left px-2 py-1 hover:bg-nexus-elevated rounded-sm transition-colors truncate max-w-[180px] sm:max-w-[220px]"
          >
            <span className="text-xs font-semibold text-nexus-text truncate block">
              {workspace.name}
            </span>
          </button>
        )}

        <div className="flex items-center border border-nexus-border rounded-sm bg-nexus-bg">
          <button
            type="button"
            onClick={undo}
            disabled={pastCount === 0}
            aria-label="Undo"
            title="Undo"
            className="p-1.5 text-nexus-muted hover:text-nexus-text disabled:opacity-30 transition-colors"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={futureCount === 0}
            aria-label="Redo"
            title="Redo"
            className="p-1.5 text-nexus-muted hover:text-nexus-text disabled:opacity-30 border-l border-nexus-border transition-colors"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={resetWorkspace}
            aria-label="Reset workspace"
            title="Reset workspace"
            className="p-1.5 text-nexus-muted hover:text-nexus-accent border-l border-nexus-border transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 3D / 2D Plan & Grid Snap */}
        <div className="hidden lg:flex items-center border border-nexus-border rounded-sm bg-nexus-bg">
          <button
            type="button"
            onClick={() => setViewMode(viewMode === "3d" ? "2d-blueprint" : "3d")}
            className={`flex items-center gap-1 px-2 py-1.5 text-[11px] font-mono transition-colors ${
              viewMode === "2d-blueprint"
                ? "bg-nexus-accent text-nexus-bg font-medium"
                : "text-nexus-muted hover:text-nexus-text"
            }`}
          >
            {viewMode === "3d" ? <Compass className="w-3 h-3" /> : <Box className="w-3 h-3" />}
            {viewMode === "3d" ? "2D Plan" : "3D View"}
          </button>
          <button
            type="button"
            onClick={() => setSnapToGrid(!snapToGrid)}
            title="Toggle 2cm grid snap"
            className={`flex items-center gap-1 px-2 py-1.5 text-[11px] font-mono border-l border-nexus-border transition-colors ${
              snapToGrid ? "text-nexus-accent" : "text-nexus-dim hover:text-nexus-text"
            }`}
          >
            <Grid3X3 className="w-3 h-3" />
            Snap
          </button>
        </div>
      </div>

      {/* Center: Camera Presets + Day/Night/Studio */}
      <div className="hidden xl:flex items-center gap-2">
        <div className="flex items-center bg-nexus-bg border border-nexus-border rounded-sm p-0.5">
          {CAMERA_OPTIONS.map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => {
                if (viewMode !== "3d") setViewMode("3d");
                setCameraPreset(cam.id);
              }}
              className={`px-2.5 py-1 text-[11px] font-mono rounded-sm transition-colors ${
                activeCameraPreset === cam.id
                  ? "bg-nexus-elevated text-nexus-text border border-nexus-borderStrong"
                  : "text-nexus-muted hover:text-nexus-text border border-transparent"
              }`}
            >
              {cam.label}
            </button>
          ))}
        </div>

        <div className="flex items-center bg-nexus-bg border border-nexus-border rounded-sm p-0.5">
          <button
            type="button"
            onClick={() => setLightingMode("day")}
            title="Daylight environment"
            className={`p-1.5 rounded-sm transition-colors ${
              workspace.lighting.mode === "day"
                ? "bg-nexus-elevated text-nexus-accent"
                : "text-nexus-muted hover:text-nexus-text"
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setLightingMode("studio")}
            title="Balanced studio lighting"
            className={`p-1.5 rounded-sm transition-colors ${
              workspace.lighting.mode === "studio"
                ? "bg-nexus-elevated text-nexus-accent"
                : "text-nexus-muted hover:text-nexus-text"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setLightingMode("night")}
            title="Night ambient environment"
            className={`p-1.5 rounded-sm transition-colors ${
              workspace.lighting.mode === "night"
                ? "bg-nexus-elevated text-nexus-accent"
                : "text-nexus-muted hover:text-nexus-text"
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Right: Compatibility Badge, Save, Share, Live Price + Add Setup */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onScrollToIssues}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm border font-mono text-[11px] transition-colors ${
            errorCount > 0
              ? "bg-nexus-danger/10 border-nexus-danger/40 text-nexus-danger"
              : warnCount > 0
                ? "bg-nexus-warning/10 border-nexus-warning/40 text-nexus-warning"
                : "bg-nexus-success/10 border-nexus-success/35 text-nexus-success"
          }`}
        >
          {errorCount > 0 ? (
            <XCircle className="w-3.5 h-3.5" />
          ) : warnCount > 0 ? (
            <AlertTriangle className="w-3.5 h-3.5" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">
            {errorCount > 0
              ? `${errorCount} Conflict${errorCount > 1 ? "s" : ""}`
              : warnCount > 0
                ? `${warnCount} Notice${warnCount > 1 ? "s" : ""}`
                : "Verified Fit"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => saveCurrentConfiguration()}
          title="Save configuration"
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-nexus-bg border border-nexus-border hover:border-nexus-borderStrong text-xs text-nexus-text rounded-sm transition-colors"
        >
          <Bookmark className="w-3.5 h-3.5 text-nexus-muted" />
          <span className="hidden sm:inline">Save</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          title="Copy shareable 3D setup URL"
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-nexus-bg border border-nexus-border hover:border-nexus-borderStrong text-xs text-nexus-text rounded-sm transition-colors"
        >
          <Share2 className="w-3.5 h-3.5 text-nexus-muted" />
          <span className="hidden md:inline">Share</span>
        </button>

        <button
          type="button"
          onClick={addCurrentSetupToCart}
          className="flex items-center gap-2 px-3 py-1.5 bg-nexus-accent hover:bg-nexus-accentHover text-nexus-bg text-xs font-semibold rounded-sm transition-colors"
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span className="font-mono">{formatCurrency(pricing.total)}</span>
          <span className="hidden sm:inline">· Add Setup</span>
        </button>
      </div>
    </div>
  );
}
