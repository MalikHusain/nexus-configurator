"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Cpu,
  Layers,
  ShieldCheck,
  Sliders,
  SunMedium,
  Volume2,
} from "lucide-react";
import { PRODUCT_CATEGORIES, PRODUCTS, getProductById } from "@/data/catalog";
import { CURATED_PRESETS } from "@/data/presets";
import { calculateWorkspacePricing, formatCurrency } from "@/lib/engine/pricing";
import { useNexusStore } from "@/store/useNexusStore";
import dynamic from "next/dynamic";
import { Footer } from "@/components/layout/Footer";

const ProductStage3D = dynamic(
  () => import("@/components/configurator/ProductStage3D").then((m) => m.ProductStage3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[420px] flex items-center justify-center bg-[#111316] font-mono text-xs text-nexus-muted">
        Loading 3D hardware stage...
      </div>
    ),
  }
);

export default function HomePage() {
  const router = useRouter();
  const loadWorkspaceConfig = useNexusStore((s) => s.loadWorkspaceConfig);
  const addProductToWorkspace = useNexusStore((s) => s.addProductToWorkspace);
  const [heroMode, setHeroMode] = useState<"photo" | "3d">("photo");

  const heroDesk = getProductById("desk-monolith-160")!;
  const featuredProducts = PRODUCTS.filter((p) => p.featured).slice(0, 6);

  const handleLoadPreset = (presetIdx: number) => {
    const preset = CURATED_PRESETS[presetIdx];
    loadWorkspaceConfig(preset.config, preset.title);
    router.push("/configurator");
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* 1. Asymmetric Architectural Hero */}
      <section className="border-b border-nexus-border bg-nexus-bg">
        <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 px-6 sm:px-10 py-12 lg:py-20 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-nexus-border">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-nexus-surface border border-nexus-border rounded-sm font-mono text-[11px] text-nexus-muted">
                <span className="w-1.5 h-1.5 rounded-full bg-nexus-accent" />
                NEXUS SYSTEM 04 · MODULAR WORKSTATION ARCHITECTURE
              </div>

              <h1 className="text-4xl sm:text-5xl xl:text-[54px] font-semibold tracking-tight leading-[1.04] text-nexus-text">
                Engineer your desk in real-time 3D.
              </h1>

              <p className="text-sm sm:text-base text-nexus-muted leading-relaxed max-w-md">
                Configure motorized architectural desks, QD-OLED displays, custom compute towers, and studio acoustics in a unified 3D environment with live compatibility rules and instant pricing.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/configurator"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-nexus-accent hover:bg-nexus-accentHover text-nexus-bg text-xs sm:text-sm font-semibold rounded-sm transition-colors"
                >
                  <Box className="w-4 h-4" />
                  Launch 3D Configurator
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/catalog"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-nexus-surface hover:bg-nexus-elevated border border-nexus-borderStrong text-nexus-text text-xs sm:text-sm font-medium rounded-sm transition-colors"
                >
                  Browse 20+ Hardware Units
                </Link>
              </div>
            </div>

            {/* Technical Spec Strip */}
            <div className="grid grid-cols-3 gap-4 pt-10 mt-10 border-t border-nexus-border font-mono">
              <div>
                <p className="text-lg sm:text-xl font-semibold text-nexus-text">26</p>
                <p className="text-[10px] text-nexus-dim uppercase tracking-wider mt-0.5">
                  3D GLB Models
                </p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-semibold text-nexus-text">100%</p>
                <p className="text-[10px] text-nexus-dim uppercase tracking-wider mt-0.5">
                  VESA & PC Checks
                </p>
              </div>
              <div>
                <p className="text-lg sm:text-xl font-semibold text-nexus-accent">Live</p>
                <p className="text-[10px] text-nexus-dim uppercase tracking-wider mt-0.5">
                  Pricing & RGB Zones
                </p>
              </div>
            </div>
          </div>

          {/* Right Visual Anchor (Photo / Live 3D Toggle) */}
          <div className="lg:col-span-7 relative min-h-[380px] lg:min-h-[560px] bg-[#111316] flex flex-col">
            <div className="absolute top-4 right-4 z-10 flex items-center bg-nexus-bg/90 border border-nexus-border rounded-sm p-0.5">
              <button
                type="button"
                onClick={() => setHeroMode("photo")}
                className={`px-3 py-1 text-[11px] font-mono rounded-sm transition-colors ${
                  heroMode === "photo"
                    ? "bg-nexus-elevated text-nexus-text border border-nexus-borderStrong"
                    : "text-nexus-muted hover:text-nexus-text"
                }`}
              >
                Studio Photo
              </button>
              <button
                type="button"
                onClick={() => setHeroMode("3d")}
                className={`px-3 py-1 text-[11px] font-mono rounded-sm transition-colors ${
                  heroMode === "3d"
                    ? "bg-nexus-accent text-nexus-bg font-medium"
                    : "text-nexus-muted hover:text-nexus-text"
                }`}
              >
                Interactive 3D
              </button>
            </div>

            {heroMode === "photo" ? (
              <div className="relative flex-1 min-h-[380px]">
                <img
                  src="/images/hero-workstation.jpg"
                  alt="NEXUS Flagship Monolith 160 walnut workstation with curved OLED monitor"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-nexus-bg/90 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-nexus-accent">
                      Featured System · Monolith 160 Walnut
                    </p>
                    <p className="text-sm font-medium text-nexus-text mt-0.5">
                      34&quot; QD-OLED · CUBE-SFF ITX · KBD-75 CNC · SONIC-M4
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLoadPreset(0)}
                    className="px-3.5 py-2 bg-nexus-bg/90 hover:bg-nexus-accent hover:text-nexus-bg border border-nexus-borderStrong text-xs font-mono text-nexus-text rounded-sm transition-colors"
                  >
                    Open Setup in 3D →
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 min-h-[420px]">
                <ProductStage3D
                  product={heroDesk}
                  material={heroDesk.materials[0]}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Engineering Architecture Strip (Not generic 3-cards — compact technical bar) */}
      <section className="border-b border-nexus-border bg-nexus-surface">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Sliders,
              title: "Spatial Drag & Surface Snap",
              desc: "Position monitors, PCs, and audio gear directly on the desk surface with 2cm grid snapping and elevation tracking.",
            },
            {
              icon: ShieldCheck,
              title: "Active Compatibility Engine",
              desc: "Validates monitor VESA weight against arm ratings, desk overhangs, and GPU/radiator clearances inside PC chassis.",
            },
            {
              icon: SunMedium,
              title: "4-Zone RGB & Daylight Studio",
              desc: "Control bias lighting, underglow, chassis RGB, and wall sconces independently across Day, Studio, and Night environments.",
            },
            {
              icon: Volume2,
              title: "Acoustic Geometry Preview",
              desc: "Inspect 60° nearfield speaker dispersion cones and planar headphone soundstage envelopes inside the 3D viewport.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-nexus-text">
                  <Icon className="w-4 h-4 text-nexus-accent shrink-0" />
                  {item.title}
                </div>
                <p className="text-xs text-nexus-muted leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Curated Workspace Collections */}
      <section className="border-b border-nexus-border bg-nexus-bg py-14">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-accent">
                Curated Studio Configurations
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-nexus-text mt-1">
                Start from an engineered baseline
              </h2>
            </div>
            <Link
              href="/gallery"
              className="text-xs font-mono text-nexus-muted hover:text-nexus-text flex items-center gap-1.5"
            >
              View Full Gallery <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {CURATED_PRESETS.slice(0, 3).map((preset, idx) => {
              const price = calculateWorkspacePricing(preset.config).total;
              return (
                <article
                  key={preset.id}
                  className="bg-nexus-surface border border-nexus-border rounded-sm overflow-hidden flex flex-col group"
                >
                  <div className="aspect-[16/10] relative overflow-hidden bg-nexus-bg">
                    <img
                      src={preset.image}
                      alt={preset.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2 py-1 bg-nexus-bg/90 border border-nexus-border font-mono text-[10px] text-nexus-text rounded-sm">
                      {preset.styleTag}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base font-semibold text-nexus-text">
                          {preset.title}
                        </h3>
                        <span className="font-mono text-sm font-semibold text-nexus-accent shrink-0">
                          {formatCurrency(price)}
                        </span>
                      </div>
                      <p className="text-xs text-nexus-muted leading-relaxed">
                        {preset.subtitle}
                      </p>
                      <ul className="pt-2 space-y-1">
                        {preset.highlights.slice(0, 3).map((h) => (
                          <li
                            key={h}
                            className="flex items-center gap-2 text-[11px] font-mono text-nexus-dim"
                          >
                            <CheckCircle2 className="w-3 h-3 text-nexus-success shrink-0" />
                            <span className="truncate">{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLoadPreset(idx)}
                      className="w-full py-2.5 px-3 bg-nexus-elevated hover:bg-nexus-accent hover:text-nexus-bg border border-nexus-borderStrong hover:border-nexus-accent text-xs font-medium rounded-sm transition-colors flex items-center justify-center gap-2"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      Load in 3D Configurator
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Featured Hardware & Category Matrix */}
      <section className="border-b border-nexus-border bg-nexus-surface py-14">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: 9 Hardware Categories Index */}
          <div className="lg:col-span-4 space-y-5">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-accent">
                System Taxonomy
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-nexus-text mt-1">
                9 Modular Categories
              </h2>
            </div>
            <div className="border-t border-nexus-border divide-y divide-nexus-border">
              {PRODUCT_CATEGORIES.map((cat, idx) => (
                <Link
                  key={cat.id}
                  href={`/catalog?category=${cat.id}`}
                  className="py-3 flex items-center justify-between gap-3 group"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono text-[10px] text-nexus-dim">
                      0{idx + 1}
                    </span>
                    <span className="text-sm font-medium text-nexus-text group-hover:text-nexus-accent transition-colors truncate">
                      {cat.label}
                    </span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-nexus-dim group-hover:text-nexus-accent group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          {/* Right: Featured Hardware Grid */}
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-end justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-dim">
                  Flagship Components
                </p>
                <h2 className="text-2xl font-semibold tracking-tight text-nexus-text mt-1">
                  Featured Hardware
                </h2>
              </div>
              <Link
                href="/catalog"
                className="text-xs font-mono text-nexus-accent hover:underline"
              >
                All Products →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {featuredProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-nexus-bg border border-nexus-border rounded-sm p-4 flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[10px] text-nexus-dim mb-2">
                      <span>{prod.sku}</span>
                      <span className="text-nexus-text font-semibold text-xs">
                        {formatCurrency(prod.price)}
                      </span>
                    </div>
                    <Link
                      href={`/catalog/${prod.slug}`}
                      className="text-sm font-semibold text-nexus-text hover:text-nexus-accent transition-colors block"
                    >
                      {prod.name}
                    </Link>
                    <p className="text-xs text-nexus-muted mt-1 line-clamp-2">
                      {prod.tagline}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-nexus-border/70">
                    <button
                      type="button"
                      onClick={() => {
                        addProductToWorkspace(prod.id);
                        router.push("/configurator");
                      }}
                      className="flex-1 py-1.5 px-2.5 bg-nexus-elevated hover:bg-nexus-accent hover:text-nexus-bg text-[11px] font-medium rounded-sm transition-colors"
                    >
                      Add to 3D
                    </button>
                    <Link
                      href={`/catalog/${prod.slug}`}
                      className="py-1.5 px-2.5 border border-nexus-border hover:border-nexus-borderStrong text-[11px] font-mono text-nexus-muted hover:text-nexus-text rounded-sm transition-colors"
                    >
                      Specs
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Precision Acoustic & PC Compatibility Showcase */}
      <section className="bg-nexus-bg py-14">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 aspect-[16/10] border border-nexus-border rounded-sm overflow-hidden bg-nexus-surface">
            <img
              src="/images/setup-creator.jpg"
              alt="NEXUS Creator Broadcast & Spatial Audio workstation"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-5 lg:pl-6">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] text-nexus-accent uppercase tracking-wider">
              <Cpu className="w-3.5 h-3.5" />
              Rules-Driven Configuration
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-nexus-text">
              Zero guesswork between chassis, GPU lengths, VESA mounts, and desk span.
            </h2>
            <p className="text-sm text-nexus-muted leading-relaxed">
              Every NEXUS build evaluates live physical tolerances: pair a 12.8 kg 49&quot; display with a 10 kg arm and the engine flags the torque mismatch and offers a one-click upgrade to the TITAN 16 kg arm. Select an ATX motherboard inside a Mini-ITX SFF case and clearance warnings surface immediately.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/configurator"
                className="px-4 py-2.5 bg-nexus-accent hover:bg-nexus-accentHover text-nexus-bg text-xs font-semibold rounded-sm transition-colors"
              >
                Test Compatibility Engine in 3D
              </Link>
              <Link
                href="/saved"
                className="px-4 py-2.5 bg-nexus-surface border border-nexus-border hover:border-nexus-borderStrong text-nexus-text text-xs font-medium rounded-sm transition-colors"
              >
                View Saved Builds
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
