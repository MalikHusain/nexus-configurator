"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-nexus-border bg-nexus-surface mt-auto">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 bg-nexus-accent text-nexus-bg flex items-center justify-center font-mono text-[10px] font-bold">
              NX
            </span>
            <span className="text-sm font-semibold tracking-[0.22em]">NEXUS</span>
          </div>
          <p className="text-xs text-nexus-muted max-w-sm leading-relaxed">
            Precision modular workstation furniture, QD-OLED displays, and custom compute hardware engineered as one cohesive spatial system.
          </p>
          <p className="font-mono text-[11px] text-nexus-dim">
            DEMONSTRATION PLATFORM · REAL-TIME 3D & COMPATIBILITY ENGINE
          </p>
        </div>

        <div className="md:col-span-2 space-y-2.5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-dim">
            Platform
          </p>
          <ul className="space-y-1.5 text-xs text-nexus-muted">
            <li>
              <Link href="/configurator" className="hover:text-nexus-text transition-colors">
                3D Configurator
              </Link>
            </li>
            <li>
              <Link href="/catalog" className="hover:text-nexus-text transition-colors">
                Hardware Catalog
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="hover:text-nexus-text transition-colors">
                Curated Setups
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-2.5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-dim">
            Workspace
          </p>
          <ul className="space-y-1.5 text-xs text-nexus-muted">
            <li>
              <Link href="/saved" className="hover:text-nexus-text transition-colors">
                Saved Configurations
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:text-nexus-text transition-colors">
                Cart & Checkout
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-nexus-text transition-colors">
                Customer Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-3 space-y-2.5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-dim">
            Promo Codes (Demo)
          </p>
          <div className="p-3 bg-nexus-bg border border-nexus-border rounded-sm font-mono text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-nexus-accent">NEXUS10</span>
              <span className="text-nexus-muted">10% Station Credit</span>
            </div>
            <div className="flex justify-between">
              <span className="text-nexus-accent">LAUNCH150</span>
              <span className="text-nexus-muted">$150 Off Architecture</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
