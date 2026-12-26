"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Cpu,
  SunMedium,
  Volume2,
  Layers,
  Check,
  Sparkles,
} from "lucide-react";
import {
  PC_COMPONENTS,
  PRODUCT_CATEGORIES,
  PRODUCTS,
  getProductById,
} from "@/data/catalog";
import { CURATED_PRESETS, LIGHTING_THEMES } from "@/data/presets";
import { formatCurrency } from "@/lib/engine/pricing";
import { useNexusStore } from "@/store/useNexusStore";
import { ProductCategoryId } from "@/types/nexus";

type RailTab = "build" | "pc" | "lighting" | "audio";

export function ConfiguratorLeftRail() {
  const [tab, setTab] = useState<RailTab>("build");
  const [activeCategory, setActiveCategory] = useState<ProductCategoryId | "all">("all");
  const [search, setSearch] = useState("");

  const workspace = useNexusStore((s) => s.workspace);
  const addProductToWorkspace = useNexusStore((s) => s.addProductToWorkspace);
  const updatePCBuild = useNexusStore((s) => s.updatePCBuild);
  const applyLightingTheme = useNexusStore((s) => s.applyLightingTheme);
  const setAmbientIntensity = useNexusStore((s) => s.setAmbientIntensity);
  const updateLightingZone = useNexusStore((s) => s.updateLightingZone);
  const setRoomBackdrop = useNexusStore((s) => s.setRoomBackdrop);
  const updateAudioConfig = useNexusStore((s) => s.updateAudioConfig);
  const loadWorkspaceConfig = useNexusStore((s) => s.loadWorkspaceConfig);

  const placedProductIds = useMemo(
    () => new Set(workspace.items.map((i) => i.productId)),
    [workspace.items]
  );

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (activeCategory !== "all" && p.category !== activeCategory) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeCategory, search]);

  const activePCCaseItem = workspace.items.find(
    (it) => getProductById(it.productId)?.role === "pc-case"
  );
  const activePCCase = activePCCaseItem
    ? getProductById(activePCCaseItem.productId)
    : null;

  return (
    <aside className="w-full lg:w-[320px] xl:w-[340px] shrink-0 border-b lg:border-b-0 lg:border-r border-nexus-border bg-nexus-surface flex flex-col max-h-[420px] lg:max-h-none overflow-hidden">
      {/* Studio Mode Tabs */}
      <div className="grid grid-cols-4 border-b border-nexus-border bg-nexus-bg">
        {[
          { id: "build" as const, label: "Build", icon: Layers },
          { id: "pc" as const, label: "PC Rig", icon: Cpu },
          { id: "lighting" as const, label: "Light", icon: SunMedium },
          { id: "audio" as const, label: "Audio", icon: Volume2 },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium border-b-2 transition-colors ${
                active
                  ? "border-nexus-accent text-nexus-text bg-nexus-surface"
                  : "border-transparent text-nexus-muted hover:text-nexus-text"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${active ? "text-nexus-accent" : ""}`} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {tab === "build" && (
          <>
            {/* Quick Curated Presets */}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim mb-2">
                Load Studio Preset
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {CURATED_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => loadWorkspaceConfig(preset.config, preset.title)}
                    className={`text-left px-2.5 py-1.5 rounded-sm border text-[11px] transition-colors ${
                      workspace.id === preset.config.id
                        ? "border-nexus-accent bg-nexus-accentMuted text-nexus-text"
                        : "border-nexus-border bg-nexus-bg hover:border-nexus-borderStrong text-nexus-muted hover:text-nexus-text"
                    }`}
                  >
                    <span className="block font-medium truncate">{preset.title}</span>
                    <span className="font-mono text-[9px] text-nexus-dim">
                      {preset.styleTag}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Search & Category Filter */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-nexus-dim absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search hardware, desks, monitors..."
                  className="w-full bg-nexus-bg border border-nexus-border focus:border-nexus-accent rounded-sm pl-8 pr-3 py-1.5 text-xs text-nexus-text placeholder:text-nexus-dim outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setActiveCategory("all")}
                  className={`px-2 py-1 text-[10px] font-mono rounded-sm border transition-colors ${
                    activeCategory === "all"
                      ? "bg-nexus-elevated border-nexus-accent text-nexus-text"
                      : "bg-nexus-bg border-nexus-border text-nexus-muted hover:text-nexus-text"
                  }`}
                >
                  All ({PRODUCTS.length})
                </button>
                {PRODUCT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-2 py-1 text-[10px] font-mono rounded-sm border transition-colors ${
                      activeCategory === cat.id
                        ? "bg-nexus-elevated border-nexus-accent text-nexus-text"
                        : "bg-nexus-bg border-nexus-border text-nexus-muted hover:text-nexus-text"
                    }`}
                  >
                    {cat.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* Hardware List */}
            <div className="space-y-2">
              {filteredProducts.map((product) => {
                const isPlaced = placedProductIds.has(product.id);
                return (
                  <div
                    key={product.id}
                    className="p-2.5 bg-nexus-bg border border-nexus-border hover:border-nexus-borderStrong rounded-sm flex items-start justify-between gap-2.5 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium text-nexus-text truncate">
                          {product.name}
                        </span>
                        {isPlaced && (
                          <span className="inline-flex items-center gap-0.5 font-mono text-[9px] px-1 py-0.5 bg-nexus-success/15 text-nexus-success rounded-sm shrink-0">
                            <Check className="w-2.5 h-2.5" /> Active
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-nexus-dim line-clamp-1 mt-0.5">
                        {product.tagline}
                      </p>
                      <div className="flex items-center gap-2 mt-1.5 font-mono text-[10px] text-nexus-muted">
                        <span className="text-nexus-text font-medium">
                          {formatCurrency(product.price)}
                        </span>
                        <span>·</span>
                        <span>
                          {product.dimensionsCm.width}×{product.dimensionsCm.depth}cm
                        </span>
                        <span>·</span>
                        <span>{product.weightKg}kg</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => addProductToWorkspace(product.id)}
                      aria-label={`Add ${product.name} to workspace`}
                      className="shrink-0 px-2.5 py-1.5 bg-nexus-elevated hover:bg-nexus-accent hover:text-nexus-bg border border-nexus-borderStrong hover:border-nexus-accent text-[11px] font-medium rounded-sm transition-colors flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      {product.role === "desk" || product.role === "chair"
                        ? "Use"
                        : "Add"}
                    </button>
                  </div>
                );
              })}
              {filteredProducts.length === 0 && (
                <p className="text-xs text-nexus-dim text-center py-6">
                  No hardware matches &ldquo;{search}&rdquo;.
                </p>
              )}
            </div>
          </>
        )}

        {tab === "pc" && (
          <div className="space-y-4">
            <div className="p-3 bg-nexus-bg border border-nexus-border rounded-sm">
              <p className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim">
                Active Chassis Envelope
              </p>
              {activePCCase ? (
                <div className="mt-1.5 space-y-1">
                  <p className="text-xs font-semibold text-nexus-text">
                    {activePCCase.name}
                  </p>
                  <p className="font-mono text-[10px] text-nexus-muted">
                    Boards:{" "}
                    {activePCCase.compatibility.supportedFormFactors?.join(", ")}
                  </p>
                  <p className="font-mono text-[10px] text-nexus-muted">
                    Max GPU: {activePCCase.compatibility.maxGpuLengthMm}mm · Max Rad:{" "}
                    {activePCCase.compatibility.maxRadiatorMm}mm
                  </p>
                </div>
              ) : (
                <div className="mt-1.5 space-y-2">
                  <p className="text-xs text-nexus-warning">
                    No PC chassis currently placed in scene.
                  </p>
                  <button
                    type="button"
                    onClick={() => addProductToWorkspace("pc-cube-sff")}
                    className="px-2.5 py-1 bg-nexus-accent text-nexus-bg text-[11px] font-medium rounded-sm"
                  >
                    Add CUBE-SFF Chassis
                  </button>
                </div>
              )}
            </div>

            {/* Motherboard */}
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim block">
                Motherboard Form Factor
              </label>
              {PC_COMPONENTS.motherboards.map((mb) => {
                const selected = workspace.pcBuild.motherboardId === mb.id;
                const supported =
                  !activePCCase ||
                  activePCCase.compatibility.supportedFormFactors?.includes(mb.formFactor);
                return (
                  <button
                    key={mb.id}
                    type="button"
                    onClick={() => updatePCBuild({ motherboardId: mb.id })}
                    className={`w-full text-left p-2.5 rounded-sm border transition-colors ${
                      selected
                        ? "border-nexus-accent bg-nexus-accentMuted"
                        : "border-nexus-border bg-nexus-bg hover:border-nexus-borderStrong"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-nexus-text">{mb.name}</span>
                      <span className="font-mono text-nexus-text">
                        {formatCurrency(mb.price)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1 font-mono text-[10px]">
                      <span className="text-nexus-dim">{mb.specs}</span>
                      {!supported && (
                        <span className="text-nexus-danger">Incompatible</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* GPU */}
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim block">
                Graphics Card (Length Validation)
              </label>
              {PC_COMPONENTS.gpus.map((gpu) => {
                const selected = workspace.pcBuild.gpuId === gpu.id;
                const fits =
                  !activePCCase ||
                  gpu.lengthMm <= (activePCCase.compatibility.maxGpuLengthMm ?? 999);
                return (
                  <button
                    key={gpu.id}
                    type="button"
                    onClick={() => updatePCBuild({ gpuId: gpu.id })}
                    className={`w-full text-left p-2.5 rounded-sm border transition-colors ${
                      selected
                        ? "border-nexus-accent bg-nexus-accentMuted"
                        : "border-nexus-border bg-nexus-bg hover:border-nexus-borderStrong"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-nexus-text">{gpu.name}</span>
                      <span className="font-mono text-nexus-text">
                        {formatCurrency(gpu.price)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1 font-mono text-[10px]">
                      <span className="text-nexus-dim">{gpu.specs}</span>
                      {!fits && (
                        <span className="text-nexus-danger">Too Long</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Liquid Cooler */}
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim block">
                Liquid Cooler (Radiator Envelope)
              </label>
              {PC_COMPONENTS.coolers.map((c) => {
                const selected = workspace.pcBuild.coolerId === c.id;
                const fits =
                  !activePCCase ||
                  c.radiatorMm <= (activePCCase.compatibility.maxRadiatorMm ?? 999);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => updatePCBuild({ coolerId: c.id })}
                    className={`w-full text-left p-2.5 rounded-sm border transition-colors ${
                      selected
                        ? "border-nexus-accent bg-nexus-accentMuted"
                        : "border-nexus-border bg-nexus-bg hover:border-nexus-borderStrong"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-nexus-text">{c.name}</span>
                      <span className="font-mono text-nexus-text">
                        {formatCurrency(c.price)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1 font-mono text-[10px]">
                      <span className="text-nexus-dim">{c.specs}</span>
                      {!fits && (
                        <span className="text-nexus-danger">Won&apos;t Fit</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Power Supply */}
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim block">
                Power Supply Unit
              </label>
              {PC_COMPONENTS.psus.map((psu) => {
                const selected = workspace.pcBuild.psuId === psu.id;
                return (
                  <button
                    key={psu.id}
                    type="button"
                    onClick={() => updatePCBuild({ psuId: psu.id })}
                    className={`w-full text-left p-2.5 rounded-sm border transition-colors ${
                      selected
                        ? "border-nexus-accent bg-nexus-accentMuted"
                        : "border-nexus-border bg-nexus-bg hover:border-nexus-borderStrong"
                    }`}
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-medium text-nexus-text">{psu.name}</span>
                      <span className="font-mono text-nexus-text">
                        {formatCurrency(psu.price)}
                      </span>
                    </div>
                    <span className="block mt-1 font-mono text-[10px] text-nexus-dim">
                      {psu.specs}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === "lighting" && (
          <div className="space-y-4">
            {/* Room Architecture */}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim mb-2">
                Architectural Room Backdrop
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: "acoustic-slat" as const, label: "Walnut Slat" },
                  { id: "graphite-studio" as const, label: "Graphite" },
                  { id: "concrete-loft" as const, label: "Concrete" },
                ].map((bg) => (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => setRoomBackdrop(bg.id)}
                    className={`px-2 py-1.5 text-[11px] rounded-sm border transition-colors ${
                      workspace.roomBackdrop === bg.id
                        ? "border-nexus-accent bg-nexus-accentMuted text-nexus-text"
                        : "border-nexus-border bg-nexus-bg text-nexus-muted hover:text-nexus-text"
                    }`}
                  >
                    {bg.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Preset Lighting Themes */}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim mb-2">
                Illumination Themes
              </p>
              <div className="space-y-1.5">
                {LIGHTING_THEMES.map((theme) => {
                  const active = workspace.lighting.presetId === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => applyLightingTheme(theme.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-sm border text-xs transition-colors ${
                        active
                          ? "border-nexus-accent bg-nexus-accentMuted text-nexus-text"
                          : "border-nexus-border bg-nexus-bg text-nexus-muted hover:text-nexus-text"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Sparkles className="w-3 h-3 text-nexus-accent" />
                        {theme.name}
                      </span>
                      <span className="flex items-center gap-1">
                        {[theme.deskUnderglow, theme.monitorBias, theme.pcInternal].map(
                          (c, idx) => (
                            <span
                              key={idx}
                              className="w-2.5 h-2.5 rounded-full border border-white/20"
                              style={{ backgroundColor: c }}
                            />
                          )
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ambient Master Intensity */}
            <div className="p-3 bg-nexus-bg border border-nexus-border rounded-sm space-y-2">
              <div className="flex justify-between font-mono text-[11px]">
                <span className="text-nexus-muted">Room Ambient Fill</span>
                <span className="text-nexus-text">
                  {Math.round(workspace.lighting.ambientIntensity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.15}
                max={1.1}
                step={0.05}
                value={workspace.lighting.ambientIntensity}
                onChange={(e) => setAmbientIntensity(parseFloat(e.target.value))}
                className="w-full accent-[#FF5A1F]"
              />
            </div>

            {/* Independent RGB Zones */}
            <div className="space-y-2.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim">
                Independent RGB Zones
              </p>
              {(
                [
                  { key: "monitorBias", label: "Monitor Bias Backlight" },
                  { key: "deskUnderglow", label: "Desk Underglow Channel" },
                  { key: "pcInternal", label: "PC Chassis Internal RGB" },
                  { key: "wallPanels", label: "Wall Acoustic Sconces" },
                ] as const
              ).map(({ key, label }) => {
                const zone = workspace.lighting.zones[key];
                return (
                  <div
                    key={key}
                    className="p-2.5 bg-nexus-bg border border-nexus-border rounded-sm space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-xs text-nexus-text cursor-pointer">
                        <input
                          type="checkbox"
                          checked={zone.enabled}
                          onChange={(e) =>
                            updateLightingZone(key, { enabled: e.target.checked })
                          }
                          className="accent-[#FF5A1F]"
                        />
                        {label}
                      </label>
                      <input
                        type="color"
                        value={zone.color}
                        aria-label={`${label} color`}
                        onChange={(e) =>
                          updateLightingZone(key, { color: e.target.value })
                        }
                        className="w-6 h-5 bg-transparent border border-nexus-border rounded-sm cursor-pointer"
                      />
                    </div>
                    {zone.enabled && (
                      <input
                        type="range"
                        min={0.1}
                        max={1.5}
                        step={0.05}
                        value={zone.intensity}
                        onChange={(e) =>
                          updateLightingZone(key, {
                            intensity: parseFloat(e.target.value),
                          })
                        }
                        className="w-full accent-[#FF5A1F]"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "audio" && (
          <div className="space-y-4">
            <div className="p-3 bg-nexus-bg border border-nexus-accent/40 rounded-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-nexus-text">
                  3D Spatial Geometry Overlay
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateAudioConfig({
                      showSpatialVisualizer: !workspace.audio.showSpatialVisualizer,
                    })
                  }
                  className={`px-2.5 py-1 text-[11px] font-mono rounded-sm transition-colors ${
                    workspace.audio.showSpatialVisualizer
                      ? "bg-nexus-accent text-nexus-bg font-medium"
                      : "bg-nexus-elevated text-nexus-muted border border-nexus-border"
                  }`}
                >
                  {workspace.audio.showSpatialVisualizer ? "ON" : "OFF"}
                </button>
              </div>
              <p className="text-[11px] text-nexus-muted leading-relaxed">
                Visualizes stereo dispersion cones, 60° equilateral listening sweet-spot, and acoustic wave envelopes inside the 3D scene.
              </p>
              <p className="font-mono text-[10px] text-nexus-dim">
                NOTE: Visual geometric acoustic preview only — no browser DSP audio simulation.
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim">
                Monitoring Configuration
              </p>
              {[
                {
                  id: "nearfield-stereo" as const,
                  title: "Nearfield Studio Stereo",
                  desc: "SONIC-M4 60° coaxial toe-in toward seat",
                },
                {
                  id: "headphone-reference" as const,
                  title: "Planar Open-Back Field",
                  desc: "PLANAR-H1 wide holographic headstage",
                },
                {
                  id: "surround-sim" as const,
                  title: "Hybrid Desk + Sub Boundary",
                  desc: "Combined speaker + room dispersion envelope",
                },
              ].map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() =>
                    updateAudioConfig({
                      listeningMode: mode.id,
                      showSpatialVisualizer: true,
                    })
                  }
                  className={`w-full text-left p-2.5 rounded-sm border transition-colors ${
                    workspace.audio.listeningMode === mode.id
                      ? "border-nexus-accent bg-nexus-accentMuted"
                      : "border-nexus-border bg-nexus-bg hover:border-nexus-borderStrong"
                  }`}
                >
                  <span className="block text-xs font-medium text-nexus-text">
                    {mode.title}
                  </span>
                  <span className="block text-[11px] text-nexus-dim mt-0.5">
                    {mode.desc}
                  </span>
                </button>
              ))}
            </div>

            {/* Audio Comparison Spec Table */}
            <div className="border border-nexus-border rounded-sm overflow-hidden bg-nexus-bg">
              <div className="px-3 py-2 border-b border-nexus-border font-mono text-[10px] uppercase tracking-wider text-nexus-dim">
                NEXUS Acoustic Comparison
              </div>
              <table className="w-full text-[11px]">
                <tbody className="divide-y divide-nexus-border font-mono">
                  <tr>
                    <td className="p-2 text-nexus-muted">SONIC-M4</td>
                    <td className="p-2 text-nexus-text">48Hz–24kHz</td>
                    <td className="p-2 text-right text-nexus-accent">60° Cone</td>
                  </tr>
                  <tr>
                    <td className="p-2 text-nexus-muted">PLANAR-H1</td>
                    <td className="p-2 text-nexus-text">8Hz–52kHz</td>
                    <td className="p-2 text-right text-nexus-accent">Open 100mm</td>
                  </tr>
                  <tr>
                    <td className="p-2 text-nexus-muted">VOX-XLR</td>
                    <td className="p-2 text-nexus-text">50Hz–18kHz</td>
                    <td className="p-2 text-right text-nexus-accent">Supercardioid</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
