"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Box, Package, Settings, User, CheckCircle2 } from "lucide-react";
import { formatCurrency } from "@/lib/engine/pricing";
import { useNexusStore } from "@/store/useNexusStore";
import { Footer } from "@/components/layout/Footer";

export default function CustomerDashboardPage() {
  const router = useRouter();
  const customerProfile = useNexusStore((s) => s.customerProfile);
  const savedConfigurations = useNexusStore((s) => s.savedConfigurations);
  const orders = useNexusStore((s) => s.orders);
  const updateProfile = useNexusStore((s) => s.updateProfile);
  const loadWorkspaceConfig = useNexusStore((s) => s.loadWorkspaceConfig);
  const showToast = useNexusStore((s) => s.showToast);

  const [name, setName] = useState(customerProfile.name);
  const [email, setEmail] = useState(customerProfile.email);
  const [role, setRole] = useState(customerProfile.studioRole);
  const [backdrop, setBackdrop] = useState(customerProfile.defaultBackdrop);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      email,
      studioRole: role,
      defaultBackdrop: backdrop,
    });
    showToast("Account preferences saved", "success");
  };

  return (
    <div className="flex-1 flex flex-col bg-nexus-bg">
      <section className="border-b border-nexus-border bg-nexus-surface">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 py-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-nexus-elevated border border-nexus-borderStrong rounded-sm flex items-center justify-center">
              <User className="w-5 h-5 text-nexus-accent" />
            </div>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-accent">
                NEXUS Studio Account
              </p>
              <h1 className="text-2xl sm:text-3xl font-semibold text-nexus-text">
                {customerProfile.name}
              </h1>
              <p className="text-xs text-nexus-muted">
                {customerProfile.studioRole} · {customerProfile.email}
              </p>
            </div>
          </div>

          <div className="flex gap-6 font-mono text-xs">
            <div>
              <p className="text-nexus-dim">SAVED BUILDS</p>
              <p className="text-lg font-semibold text-nexus-text">
                {savedConfigurations.length}
              </p>
            </div>
            <div>
              <p className="text-nexus-dim">DEMO ORDERS</p>
              <p className="text-lg font-semibold text-nexus-text">{orders.length}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1600px] w-full mx-auto px-6 sm:px-10 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1">
        {/* Left: Saved Workspaces & Order History */}
        <div className="lg:col-span-8 space-y-8">
          {/* Saved Workspaces */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-nexus-text flex items-center gap-2">
                <Box className="w-4 h-4 text-nexus-accent" />
                Saved Workspaces
              </h2>
              <Link
                href="/saved"
                className="text-xs font-mono text-nexus-accent hover:underline"
              >
                Manage All →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedConfigurations.slice(0, 4).map((cfg) => (
                <div
                  key={cfg.id}
                  className="p-4 bg-nexus-surface border border-nexus-border rounded-sm flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="text-sm font-semibold text-nexus-text">
                        {cfg.name}
                      </h3>
                      <span className="font-mono text-xs text-nexus-accent">
                        {formatCurrency(cfg.cachedTotal)}
                      </span>
                    </div>
                    <p className="text-xs text-nexus-muted mt-1">{cfg.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      loadWorkspaceConfig(cfg.config, cfg.name);
                      router.push("/configurator");
                    }}
                    className="w-full py-1.5 bg-nexus-bg hover:bg-nexus-accent hover:text-nexus-bg border border-nexus-border text-xs font-medium rounded-sm transition-colors"
                  >
                    Launch in 3D Configurator
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Order History */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-nexus-text flex items-center gap-2">
              <Package className="w-4 h-4 text-nexus-accent" />
              Demonstration Order History
            </h2>

            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.orderNumber}
                  className="p-5 bg-nexus-surface border border-nexus-border rounded-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-nexus-border">
                    <div>
                      <span className="font-mono text-xs font-semibold text-nexus-text">
                        #{order.orderNumber}
                      </span>
                      <span className="font-mono text-[11px] text-nexus-dim ml-3">
                        {new Date(order.placedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-nexus-success/10 border border-nexus-success/30 rounded-sm font-mono text-[10px] text-nexus-success">
                        <CheckCircle2 className="w-3 h-3" />
                        {order.status}
                      </span>
                      <span className="font-mono text-sm font-semibold text-nexus-accent">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    {order.items.map((it) => (
                      <div
                        key={it.id}
                        className="flex justify-between text-xs text-nexus-muted"
                      >
                        <span>
                          {it.quantity}× {it.title}{" "}
                          <span className="text-nexus-dim">({it.subtitle})</span>
                        </span>
                        <span className="font-mono">
                          {formatCurrency(it.unitPrice * it.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Account Settings */}
        <div className="lg:col-span-4">
          <form
            onSubmit={handleSaveSettings}
            className="p-6 bg-nexus-surface border border-nexus-border rounded-sm space-y-4"
          >
            <h2 className="text-base font-semibold text-nexus-text flex items-center gap-2">
              <Settings className="w-4 h-4 text-nexus-accent" />
              Account & Studio Settings
            </h2>

            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim block">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-nexus-bg border border-nexus-border focus:border-nexus-accent px-3 py-2 text-xs text-nexus-text rounded-sm outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim block">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-nexus-bg border border-nexus-border focus:border-nexus-accent px-3 py-2 text-xs text-nexus-text rounded-sm outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim block">
                Workspace Discipline
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-nexus-bg border border-nexus-border focus:border-nexus-accent px-3 py-2 text-xs text-nexus-text rounded-sm outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim block">
                Default Studio Backdrop
              </label>
              <select
                value={backdrop}
                onChange={(e) => setBackdrop(e.target.value as typeof backdrop)}
                className="w-full bg-nexus-bg border border-nexus-border rounded-sm px-3 py-2 text-xs text-nexus-text outline-none"
              >
                <option value="acoustic-slat">Acoustic Walnut Slat</option>
                <option value="graphite-studio">Deep Graphite Studio</option>
                <option value="concrete-loft">Architectural Concrete</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-nexus-accent hover:bg-nexus-accentHover text-nexus-bg text-xs font-semibold rounded-sm transition-colors"
            >
              Save Preferences
            </button>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
}
