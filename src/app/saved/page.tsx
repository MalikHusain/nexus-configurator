"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookmarkPlus,
  Box,
  Copy,
  Share2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import { calculateWorkspacePricing, formatCurrency } from "@/lib/engine/pricing";
import { encodeWorkspaceConfig } from "@/lib/engine/serialization";
import { useNexusStore } from "@/store/useNexusStore";
import { Footer } from "@/components/layout/Footer";

export default function SavedConfigurationsPage() {
  const router = useRouter();
  const savedConfigurations = useNexusStore((s) => s.savedConfigurations);
  const workspace = useNexusStore((s) => s.workspace);
  const saveCurrentConfiguration = useNexusStore((s) => s.saveCurrentConfiguration);
  const loadWorkspaceConfig = useNexusStore((s) => s.loadWorkspaceConfig);
  const duplicateSavedConfiguration = useNexusStore((s) => s.duplicateSavedConfiguration);
  const deleteSavedConfiguration = useNexusStore((s) => s.deleteSavedConfiguration);
  const showToast = useNexusStore((s) => s.showToast);

  const [newName, setNewName] = useState("");
  const currentTotal = calculateWorkspacePricing(workspace).total;

  const handleSaveActive = (e: React.FormEvent) => {
    e.preventDefault();
    saveCurrentConfiguration(newName || undefined);
    setNewName("");
  };

  const handleShare = async (idx: number) => {
    const entry = savedConfigurations[idx];
    if (!entry) return;
    const encoded = encodeWorkspaceConfig(entry.config);
    const url = `${window.location.origin}/configurator?cfg=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      showToast(`Share URL copied for "${entry.name}"`, "success");
    } catch {
      showToast("Generated share link in configurator", "info");
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-nexus-bg">
      <section className="border-b border-nexus-border bg-nexus-surface">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 py-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-accent">
              Workspace Archive · Persistent Local Storage
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-nexus-text mt-1">
              Saved Configurations
            </h1>
            <p className="text-sm text-nexus-muted mt-1">
              Snapshot, duplicate, share via URL, or reopen any custom 3D build.
            </p>
          </div>

          {/* Save Current Active Workspace Form */}
          <form
            onSubmit={handleSaveActive}
            className="flex flex-wrap items-center gap-2 bg-nexus-bg border border-nexus-border p-2 rounded-sm"
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={`Save "${workspace.name}" (${formatCurrency(currentTotal)})`}
              className="bg-transparent px-2.5 py-1.5 text-xs text-nexus-text placeholder:text-nexus-dim outline-none w-64"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 bg-nexus-accent hover:bg-nexus-accentHover text-nexus-bg text-xs font-semibold rounded-sm transition-colors flex items-center gap-1.5"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Save Snapshot
            </button>
          </form>
        </div>
      </section>

      <section className="max-w-[1600px] w-full mx-auto px-6 sm:px-10 py-10 flex-1">
        {savedConfigurations.length === 0 ? (
          <div className="p-12 border border-nexus-border bg-nexus-surface rounded-sm text-center space-y-3">
            <p className="text-sm font-medium text-nexus-text">
              No saved configurations yet.
            </p>
            <p className="text-xs text-nexus-muted">
              Build a desk setup in the 3D Configurator and click Save Snapshot.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {savedConfigurations.map((saved, idx) => {
              const StatusIcon =
                saved.compatibilityStatus === "verified"
                  ? CheckCircle2
                  : saved.compatibilityStatus === "warnings"
                    ? AlertTriangle
                    : XCircle;
              const statusColor =
                saved.compatibilityStatus === "verified"
                  ? "text-nexus-success"
                  : saved.compatibilityStatus === "warnings"
                    ? "text-nexus-warning"
                    : "text-nexus-danger";

              return (
                <article
                  key={saved.id}
                  className="bg-nexus-surface border border-nexus-border rounded-sm overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="aspect-[16/9] bg-nexus-bg relative overflow-hidden">
                      <img
                        src={saved.thumbnail}
                        alt={saved.name}
                        className="w-full h-full object-cover opacity-85"
                      />
                      <span
                        className={`absolute top-3 left-3 px-2 py-1 bg-nexus-bg/90 border border-nexus-border rounded-sm font-mono text-[10px] flex items-center gap-1 ${statusColor}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        {saved.compatibilityStatus.toUpperCase()}
                      </span>
                    </div>

                    <div className="p-5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-base font-semibold text-nexus-text">
                          {saved.name}
                        </h2>
                        <span className="font-mono text-sm font-semibold text-nexus-accent shrink-0">
                          {formatCurrency(saved.cachedTotal)}
                        </span>
                      </div>
                      <p className="text-xs text-nexus-muted">{saved.description}</p>
                      <p className="font-mono text-[10px] text-nexus-dim pt-1">
                        Updated {new Date(saved.updatedAt).toLocaleDateString()} ·{" "}
                        {saved.config.items.length} units
                      </p>
                    </div>
                  </div>

                  <div className="p-4 pt-0 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        loadWorkspaceConfig(saved.config, saved.name);
                        router.push("/configurator");
                      }}
                      className="flex-1 py-2 px-3 bg-nexus-elevated hover:bg-nexus-accent hover:text-nexus-bg border border-nexus-borderStrong hover:border-nexus-accent text-xs font-medium rounded-sm transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Box className="w-3.5 h-3.5" />
                      Open in 3D
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateSavedConfiguration(saved.id)}
                      title="Duplicate configuration"
                      aria-label={`Duplicate ${saved.name}`}
                      className="p-2 bg-nexus-bg border border-nexus-border hover:border-nexus-borderStrong text-nexus-muted hover:text-nexus-text rounded-sm transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(idx)}
                      title="Copy share URL"
                      aria-label={`Share ${saved.name}`}
                      className="p-2 bg-nexus-bg border border-nexus-border hover:border-nexus-borderStrong text-nexus-muted hover:text-nexus-text rounded-sm transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedConfiguration(saved.id)}
                      title="Delete configuration"
                      aria-label={`Delete ${saved.name}`}
                      className="p-2 bg-nexus-bg border border-nexus-border hover:border-nexus-danger text-nexus-muted hover:text-nexus-danger rounded-sm transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
