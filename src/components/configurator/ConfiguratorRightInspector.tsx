"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Trash2,
  Wrench,
  XCircle,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { getProductById } from "@/data/catalog";
import { getDeskFootprint } from "@/lib/engine/compatibility";
import { formatCurrency } from "@/lib/engine/pricing";
import { useNexusStore } from "@/store/useNexusStore";
import { CompatibilityIssue, PricingBreakdown } from "@/types/nexus";

interface ConfiguratorRightInspectorProps {
  issues: CompatibilityIssue[];
  pricing: PricingBreakdown;
  issuesRef: React.RefObject<HTMLDivElement | null>;
}

export function ConfiguratorRightInspector({
  issues,
  pricing,
  issuesRef,
}: ConfiguratorRightInspectorProps) {
  const workspace = useNexusStore((s) => s.workspace);
  const selectedInstanceId = useNexusStore((s) => s.selectedInstanceId);
  const selectItem = useNexusStore((s) => s.selectItem);
  const removeItem = useNexusStore((s) => s.removeItem);
  const updateItemTransform = useNexusStore((s) => s.updateItemTransform);
  const updateItemVariant = useNexusStore((s) => s.updateItemVariant);
  const updateItemMaterial = useNexusStore((s) => s.updateItemMaterial);
  const setDeskHeightCm = useNexusStore((s) => s.setDeskHeightCm);
  const setPromoCode = useNexusStore((s) => s.setPromoCode);
  const applyCompatibilityFix = useNexusStore((s) => s.applyCompatibilityFix);

  const [pricingExpanded, setPricingExpanded] = useState(true);

  const selectedItem =
    workspace.items.find((i) => i.instanceId === selectedInstanceId) ?? null;
  const selectedProduct = selectedItem
    ? getProductById(selectedItem.productId) ?? null
    : null;
  const deskMeta = getDeskFootprint(workspace);

  return (
    <aside className="w-full lg:w-[340px] xl:w-[360px] shrink-0 border-t lg:border-t-0 lg:border-l border-nexus-border bg-nexus-surface flex flex-col overflow-y-auto">
      {/* 1. Sit / Stand Elevation + Selected Object Inspector */}
      <div className="p-3.5 border-b border-nexus-border space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim flex items-center gap-1.5">
            <ArrowUpDown className="w-3 h-3 text-nexus-accent" />
            Desk Elevation
          </span>
          <span className="font-mono text-xs text-nexus-text">
            {workspace.deskHeightCm} cm{" "}
            <span className="text-nexus-dim">
              ({workspace.deskHeightCm >= 100 ? "Standing" : "Seated"})
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={68}
            max={122}
            step={1}
            value={workspace.deskHeightCm}
            onChange={(e) => setDeskHeightCm(parseInt(e.target.value, 10))}
            aria-label="Desk elevation height in centimeters"
            className="flex-1 accent-[#FF5A1F]"
          />
          <button
            type="button"
            onClick={() => setDeskHeightCm(workspace.deskHeightCm >= 100 ? 74 : 112)}
            className="px-2 py-1 text-[10px] font-mono bg-nexus-bg border border-nexus-border hover:border-nexus-accent rounded-sm"
          >
            {workspace.deskHeightCm >= 100 ? "Sit 74" : "Stand 112"}
          </button>
        </div>
      </div>

      {/* Selected Product Controls */}
      <div className="p-3.5 border-b border-nexus-border space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim flex items-center gap-1.5">
            <Sliders className="w-3 h-3 text-nexus-accent" />
            {selectedProduct ? "Object Inspector" : "Workspace Objects"}
          </span>
          {selectedProduct && (
            <button
              type="button"
              onClick={() => selectItem(null)}
              className="font-mono text-[10px] text-nexus-muted hover:text-nexus-text"
            >
              Show All ({workspace.items.length})
            </button>
          )}
        </div>

        {selectedItem && selectedProduct ? (
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-nexus-text">
                  {selectedProduct.name}
                </h3>
                <p className="font-mono text-[10px] text-nexus-dim">
                  {selectedProduct.sku} · {selectedProduct.weightKg} kg
                </p>
              </div>
              {selectedProduct.role !== "desk" && (
                <button
                  type="button"
                  onClick={() => removeItem(selectedItem.instanceId)}
                  aria-label="Remove selected product"
                  className="p-1.5 bg-nexus-bg border border-nexus-border hover:border-nexus-danger text-nexus-muted hover:text-nexus-danger rounded-sm transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Variants */}
            {selectedProduct.variants.length > 0 && (
              <div className="space-y-1.5">
                <label className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim block">
                  Configuration Variant
                </label>
                <div className="space-y-1">
                  {selectedProduct.variants.map((v) => {
                    const active = selectedItem.variantId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => updateItemVariant(selectedItem.instanceId, v.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-sm border transition-colors ${
                          active
                            ? "border-nexus-accent bg-nexus-accentMuted text-nexus-text"
                            : "border-nexus-border bg-nexus-bg text-nexus-muted hover:text-nexus-text"
                        }`}
                      >
                        <span>{v.name}</span>
                        <span className="font-mono text-[11px]">
                          {v.priceDelta === 0
                            ? "Included"
                            : v.priceDelta > 0
                              ? `+${formatCurrency(v.priceDelta)}`
                              : formatCurrency(v.priceDelta)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Material / Finish Swatches */}
            {selectedProduct.materials.length > 0 && (
              <div className="space-y-1.5">
                <label className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim block">
                  Material & Finish
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {selectedProduct.materials.map((mat) => {
                    const active = selectedItem.materialId === mat.id;
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() =>
                          updateItemMaterial(selectedItem.instanceId, mat.id)
                        }
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-sm border text-left transition-colors ${
                          active
                            ? "border-nexus-accent bg-nexus-accentMuted"
                            : "border-nexus-border bg-nexus-bg hover:border-nexus-borderStrong"
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-sm border border-white/25 shrink-0"
                          style={{ backgroundColor: mat.hex }}
                        />
                        <div className="min-w-0">
                          <span className="block text-[11px] text-nexus-text truncate">
                            {mat.name}
                          </span>
                          <span className="block font-mono text-[9px] text-nexus-dim">
                            {mat.priceDelta > 0
                              ? `+${formatCurrency(mat.priceDelta)}`
                              : "Included"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Position & Rotation Controls */}
            {selectedProduct.role !== "desk" &&
              selectedProduct.placementSurface !== "wall" && (
                <div className="p-2.5 bg-nexus-bg border border-nexus-border rounded-sm space-y-2.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim">
                    Spatial Coordinates
                  </p>
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-mono text-[10px]">
                      <span className="text-nexus-muted">Lateral X</span>
                      <span className="text-nexus-text">
                        {(selectedItem.position[0] * 100).toFixed(0)} cm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-(deskMeta.widthCm / 200)}
                      max={deskMeta.widthCm / 200}
                      step={0.02}
                      value={selectedItem.position[0]}
                      onChange={(e) =>
                        updateItemTransform(selectedItem.instanceId, [
                          parseFloat(e.target.value),
                          selectedItem.position[1],
                          selectedItem.position[2],
                        ])
                      }
                      className="w-full accent-[#FF5A1F]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-mono text-[10px]">
                      <span className="text-nexus-muted">Depth Z</span>
                      <span className="text-nexus-text">
                        {(selectedItem.position[2] * 100).toFixed(0)} cm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-0.45}
                      max={selectedProduct.placementSurface === "floor" ? 1.25 : 0.4}
                      step={0.02}
                      value={selectedItem.position[2]}
                      onChange={(e) =>
                        updateItemTransform(selectedItem.instanceId, [
                          selectedItem.position[0],
                          selectedItem.position[1],
                          parseFloat(e.target.value),
                        ])
                      }
                      className="w-full accent-[#FF5A1F]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-mono text-[10px]">
                      <span className="text-nexus-muted">Yaw Angle</span>
                      <span className="text-nexus-text">
                        {Math.round((selectedItem.rotationY * 180) / Math.PI)}°
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-Math.PI}
                      max={Math.PI}
                      step={0.05}
                      value={selectedItem.rotationY}
                      onChange={(e) =>
                        updateItemTransform(
                          selectedItem.instanceId,
                          selectedItem.position,
                          parseFloat(e.target.value)
                        )
                      }
                      className="w-full accent-[#FF5A1F]"
                    />
                  </div>
                </div>
              )}
          </div>
        ) : (
          <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
            {workspace.items.map((it) => {
              const p = getProductById(it.productId);
              if (!p) return null;
              return (
                <button
                  key={it.instanceId}
                  type="button"
                  onClick={() => selectItem(it.instanceId)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 bg-nexus-bg hover:bg-nexus-elevated border border-nexus-border rounded-sm text-left text-xs transition-colors"
                >
                  <span className="text-nexus-text truncate">{p.name}</span>
                  <span className="font-mono text-[10px] text-nexus-dim ml-2 shrink-0">
                    Inspect →
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Real-Time Compatibility Engine */}
      <div ref={issuesRef} className="p-3.5 border-b border-nexus-border space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim">
            Compatibility Engine
          </span>
          <span className="font-mono text-[10px] text-nexus-muted">
            {deskMeta.widthCm}×{deskMeta.depthCm}cm · {deskMeta.maxLoadKg}kg max
          </span>
        </div>

        {issues.length === 0 ? (
          <div className="p-2.5 bg-nexus-success/10 border border-nexus-success/30 rounded-sm flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-nexus-success shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-medium text-nexus-text">
                All clearances & hardware rules verified
              </p>
              <p className="text-[11px] text-nexus-muted mt-0.5">
                VESA loads, desk footprint bounds, and PC component envelopes pass validation.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {issues.map((issue) => (
              <div
                key={issue.id}
                className={`p-2.5 rounded-sm border space-y-1.5 ${
                  issue.severity === "error"
                    ? "bg-nexus-danger/10 border-nexus-danger/40"
                    : "bg-nexus-warning/10 border-nexus-warning/40"
                }`}
              >
                <div className="flex items-start gap-2">
                  {issue.severity === "error" ? (
                    <XCircle className="w-3.5 h-3.5 text-nexus-danger shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-nexus-warning shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-nexus-text">
                      {issue.title}
                    </p>
                    <p className="text-[11px] text-nexus-muted mt-0.5 leading-snug">
                      {issue.message}
                    </p>
                  </div>
                </div>
                {issue.suggestedFix && (
                  <button
                    type="button"
                    onClick={() => applyCompatibilityFix(issue.suggestedFix!)}
                    className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1 bg-nexus-bg hover:bg-nexus-elevated border border-nexus-borderStrong text-[11px] font-mono text-nexus-accent rounded-sm transition-colors"
                  >
                    <Wrench className="w-3 h-3" />
                    {issue.suggestedFix.label}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Real-Time Itemized Pricing Engine */}
      <div className="p-3.5 space-y-3">
        <button
          type="button"
          onClick={() => setPricingExpanded((v) => !v)}
          className="w-full flex items-center justify-between text-left"
        >
          <span className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim">
            Itemized Configuration ({pricing.itemCount})
          </span>
          {pricingExpanded ? (
            <ChevronUp className="w-3.5 h-3.5 text-nexus-dim" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-nexus-dim" />
          )}
        </button>

        {pricingExpanded && (
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 text-[11px]">
            {[...pricing.lineItems, ...pricing.pcComponentItems].map((line) => (
              <div
                key={line.instanceId}
                className="flex items-start justify-between gap-2 py-1 border-b border-nexus-border/50"
              >
                <div className="min-w-0">
                  <span className="block text-nexus-text truncate">{line.name}</span>
                  <span className="block font-mono text-[9px] text-nexus-dim truncate">
                    {line.variantName} · {line.materialName}
                  </span>
                </div>
                <span className="font-mono text-nexus-text shrink-0">
                  {formatCurrency(line.unitTotal)}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Promo Code Input */}
        <div className="flex gap-1.5">
          <input
            type="text"
            value={workspace.promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
            placeholder="Promo (try NEXUS10)"
            className="flex-1 bg-nexus-bg border border-nexus-border focus:border-nexus-accent px-2.5 py-1.5 font-mono text-[11px] text-nexus-text rounded-sm outline-none uppercase"
          />
        </div>

        {/* Totals */}
        <div className="space-y-1.5 pt-1 font-mono text-[11px]">
          <div className="flex justify-between text-nexus-muted">
            <span>Hardware Subtotal</span>
            <span>{formatCurrency(pricing.grossSubtotal)}</span>
          </div>
          {pricing.discounts.map((d) => (
            <div key={d.id} className="flex justify-between text-nexus-success">
              <span>{d.label}</span>
              <span>-{formatCurrency(d.amount)}</span>
            </div>
          ))}
          <div className="flex justify-between text-nexus-muted">
            <span>{pricing.shippingLabel}</span>
            <span>
              {pricing.shippingEstimate === 0
                ? "FREE"
                : formatCurrency(pricing.shippingEstimate)}
            </span>
          </div>
          <div className="flex justify-between text-nexus-muted">
            <span>Est. Tax (8.25%)</span>
            <span>{formatCurrency(pricing.taxEstimate)}</span>
          </div>
          <div className="flex justify-between text-sm font-semibold text-nexus-text pt-2 border-t border-nexus-border">
            <span>Estimated Total</span>
            <span className="text-nexus-accent">{formatCurrency(pricing.total)}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
