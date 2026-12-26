"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Box, CheckCircle2, Layers } from "lucide-react";
import { getProductById } from "@/data/catalog";
import { CURATED_PRESETS } from "@/data/presets";
import { calculateWorkspacePricing, formatCurrency } from "@/lib/engine/pricing";
import { useNexusStore } from "@/store/useNexusStore";
import { Footer } from "@/components/layout/Footer";

export default function GalleryPage() {
  const router = useRouter();
  const loadWorkspaceConfig = useNexusStore((s) => s.loadWorkspaceConfig);
  const [filterTag, setFilterTag] = useState<string>("all");

  const tags = ["all", ...CURATED_PRESETS.map((p) => p.styleTag)];
  const visible =
    filterTag === "all"
      ? CURATED_PRESETS
      : CURATED_PRESETS.filter((p) => p.styleTag === filterTag);

  return (
    <div className="flex-1 flex flex-col bg-nexus-bg">
      <section className="border-b border-nexus-border bg-nexus-surface">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 py-10 space-y-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-accent">
              Workspace Gallery · Engineered Reference Setups
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-nexus-text mt-1">
              Curated Studio & Gaming Environments
            </h1>
            <p className="text-sm text-nexus-muted mt-2 max-w-2xl">
              Every setup below is a verified, load-checked configuration. Inspect the complete hardware breakdown and load any arrangement straight into the 3D Configurator.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {tags.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilterTag(t)}
                className={`px-3 py-1.5 text-xs font-mono rounded-sm border transition-colors ${
                  filterTag === t
                    ? "bg-nexus-accent text-nexus-bg border-nexus-accent font-medium"
                    : "bg-nexus-bg border-nexus-border text-nexus-muted hover:text-nexus-text"
                }`}
              >
                {t === "all" ? "All Setups" : t}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1600px] w-full mx-auto px-6 sm:px-10 py-10 space-y-10 flex-1">
        {visible.map((preset) => {
          const pricing = calculateWorkspacePricing(preset.config);
          return (
            <article
              key={preset.id}
              className="bg-nexus-surface border border-nexus-border rounded-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto relative bg-nexus-bg">
                <img
                  src={preset.image}
                  alt={preset.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-4 left-4 px-2.5 py-1 bg-nexus-bg/90 border border-nexus-border font-mono text-[10px] text-nexus-accent rounded-sm">
                  {preset.styleTag}
                </span>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim">
                        Built For: {preset.persona}
                      </p>
                      <h2 className="text-2xl font-semibold text-nexus-text mt-1">
                        {preset.title}
                      </h2>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[10px] text-nexus-dim">
                        EST. COMPLETE BUILD
                      </p>
                      <p className="font-mono text-xl font-semibold text-nexus-accent">
                        {formatCurrency(pricing.total)}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-nexus-muted leading-relaxed">
                    {preset.description}
                  </p>

                  {/* Hardware Breakdown */}
                  <div className="border-t border-nexus-border pt-4 space-y-2">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim">
                      Hardware Breakdown ({preset.config.items.length} Units)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {preset.config.items.map((item) => {
                        const prod = getProductById(item.productId);
                        if (!prod) return null;
                        return (
                          <div
                            key={item.instanceId}
                            className="flex items-center justify-between px-2.5 py-1.5 bg-nexus-bg border border-nexus-border rounded-sm text-[11px]"
                          >
                            <span className="flex items-center gap-1.5 text-nexus-text truncate">
                              <CheckCircle2 className="w-3 h-3 text-nexus-success shrink-0" />
                              <span className="truncate">{prod.name}</span>
                            </span>
                            <span className="font-mono text-nexus-dim ml-2 shrink-0">
                              {formatCurrency(prod.price)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-nexus-border">
                  <span className="font-mono text-[11px] text-nexus-dim flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-nexus-accent" />
                    Lighting: {preset.config.lighting.presetId} · Backdrop:{" "}
                    {preset.config.roomBackdrop}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      loadWorkspaceConfig(preset.config, preset.title);
                      router.push("/configurator");
                    }}
                    className="px-4 py-2.5 bg-nexus-accent hover:bg-nexus-accentHover text-nexus-bg text-xs font-semibold rounded-sm transition-colors flex items-center gap-2"
                  >
                    <Box className="w-4 h-4" />
                    Load Setup in 3D Configurator
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <Footer />
    </div>
  );
}
