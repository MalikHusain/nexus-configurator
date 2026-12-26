"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Box,
  Layers,
  LayoutGrid,
  Bookmark,
  ShoppingBag,
  User,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { useNexusStore } from "@/store/useNexusStore";
import { calculateWorkspacePricing, formatCurrency } from "@/lib/engine/pricing";

const NAV_LINKS = [
  { href: "/configurator", label: "3D Studio", icon: Box },
  { href: "/catalog", label: "Catalog", icon: LayoutGrid },
  { href: "/gallery", label: "Gallery", icon: Layers },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/dashboard", label: "Account", icon: User },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const cart = useNexusStore((s) => s.cart);
  const workspace = useNexusStore((s) => s.workspace);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const liveTotal = calculateWorkspacePricing(workspace).total;

  return (
    <header className="sticky top-0 z-40 border-b border-nexus-border bg-nexus-bg/95 backdrop-blur-sm">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Brand mark */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-nexus-accent rounded-sm"
          >
            <span className="w-6 h-6 bg-nexus-accent text-nexus-bg flex items-center justify-center font-mono text-xs font-bold tracking-tighter">
              NX
            </span>
            <span className="text-sm font-semibold tracking-[0.22em] text-nexus-text group-hover:text-white transition-colors">
              NEXUS
            </span>
            <span className="hidden lg:inline-block font-mono text-[10px] text-nexus-dim uppercase tracking-widest border-l border-nexus-border pl-2.5">
              MODULAR WORKSPACE LAB
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium tracking-wide transition-colors rounded-sm ${
                    isActive
                      ? "bg-nexus-elevated text-nexus-text border border-nexus-borderStrong"
                      : "text-nexus-muted hover:text-nexus-text hover:bg-nexus-surface border border-transparent"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? "text-nexus-accent" : ""}`} />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {pathname !== "/configurator" && (
            <Link
              href="/configurator"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-nexus-surface border border-nexus-border hover:border-nexus-accent text-xs transition-colors rounded-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-nexus-accent" />
              <span className="text-nexus-muted">Active Build:</span>
              <span className="font-mono font-medium text-nexus-text">
                {formatCurrency(liveTotal)}
              </span>
            </Link>
          )}

          <Link
            href="/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium border rounded-sm transition-colors ${
              pathname === "/cart"
                ? "bg-nexus-accent text-nexus-bg border-nexus-accent"
                : "bg-nexus-surface border-nexus-border hover:border-nexus-borderStrong text-nexus-text"
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Cart</span>
            <span
              className={`font-mono text-[11px] px-1.5 py-0.2 rounded-sm ${
                pathname === "/cart"
                  ? "bg-nexus-bg/20 text-nexus-bg"
                  : "bg-nexus-elevated text-nexus-accent"
              }`}
            >
              {cartCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="md:hidden p-1.5 border border-nexus-border bg-nexus-surface text-nexus-text rounded-sm"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-nexus-border bg-nexus-surface px-4 py-3 space-y-1">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 text-sm rounded-sm ${
                  isActive
                    ? "bg-nexus-elevated text-nexus-text border border-nexus-borderStrong"
                    : "text-nexus-muted hover:text-nexus-text"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-nexus-accent" : ""}`} />
                {link.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
