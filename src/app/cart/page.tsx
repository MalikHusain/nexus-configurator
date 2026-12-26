"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  AlertCircle,
  Truck,
} from "lucide-react";
import { formatCurrency } from "@/lib/engine/pricing";
import { useNexusStore } from "@/store/useNexusStore";
import { DemoOrder } from "@/types/nexus";
import { Footer } from "@/components/layout/Footer";

export default function CartCheckoutPage() {
  const cart = useNexusStore((s) => s.cart);
  const customerProfile = useNexusStore((s) => s.customerProfile);
  const updateCartQuantity = useNexusStore((s) => s.updateCartQuantity);
  const removeFromCart = useNexusStore((s) => s.removeFromCart);
  const placeDemoOrder = useNexusStore((s) => s.placeDemoOrder);

  const [shippingMethod, setShippingMethod] = useState<"standard" | "white-glove">(
    "standard"
  );
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [customerName, setCustomerName] = useState(customerProfile.name);
  const [email, setEmail] = useState(customerProfile.email);
  const [address, setAddress] = useState("742 Valencia St");
  const [city, setCity] = useState("San Francisco, CA 94110");
  const [formError, setFormError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<DemoOrder | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discount =
    appliedPromo === "NEXUS10"
      ? Math.round(subtotal * 0.1)
      : appliedPromo === "LAUNCH150"
        ? Math.min(150, subtotal)
        : 0;
  const netSubtotal = Math.max(0, subtotal - discount);
  const shippingCost =
    cart.length === 0
      ? 0
      : shippingMethod === "white-glove"
        ? 149
        : netSubtotal >= 1500
          ? 0
          : 45;
  const tax = Math.round(netSubtotal * 0.0825);
  const total = netSubtotal + shippingCost + tax;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === "NEXUS10" || code === "LAUNCH150") {
      setAppliedPromo(code);
    } else {
      setAppliedPromo("");
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !email.includes("@") || !address.trim() || !city.trim()) {
      setFormError("Please complete name, valid email, and shipping address.");
      return;
    }
    setFormError("");
    const order = placeDemoOrder({
      customerName: customerName.trim(),
      shippingAddress: `${address.trim()}, ${city.trim()}`,
      shippingMethod,
      subtotal,
      discount,
      shipping: shippingCost,
      tax,
      total,
    });
    setConfirmedOrder(order);
  };

  if (confirmedOrder) {
    return (
      <div className="flex-1 flex flex-col bg-nexus-bg">
        <div className="max-w-2xl mx-auto px-6 py-16 w-full flex-1 space-y-6">
          <div className="p-8 bg-nexus-surface border border-nexus-success/40 rounded-sm space-y-5">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-nexus-success" />
              <div>
                <p className="font-mono text-[11px] text-nexus-success uppercase tracking-wider">
                  Demonstration Order Recorded
                </p>
                <h1 className="text-2xl font-semibold text-nexus-text">
                  Order #{confirmedOrder.orderNumber}
                </h1>
              </div>
            </div>

            <p className="text-xs text-nexus-muted leading-relaxed">
              This is a simulated demonstration checkout. No real payment was charged and no external payment gateway was invoked. Your demonstration order has been saved to your Customer Dashboard.
            </p>

            <div className="border-t border-b border-nexus-border py-4 space-y-2 font-mono text-xs">
              <div className="flex justify-between">
                <span className="text-nexus-muted">Recipient</span>
                <span className="text-nexus-text">{confirmedOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-nexus-muted">Destination</span>
                <span className="text-nexus-text">{confirmedOrder.shippingAddress}</span>
              </div>
              <div className="flex justify-between font-semibold text-sm pt-2">
                <span className="text-nexus-text">Total (Demo)</span>
                <span className="text-nexus-accent">
                  {formatCurrency(confirmedOrder.total)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="px-4 py-2.5 bg-nexus-accent hover:bg-nexus-accentHover text-nexus-bg text-xs font-semibold rounded-sm transition-colors"
              >
                View in Customer Dashboard
              </Link>
              <Link
                href="/configurator"
                className="px-4 py-2.5 bg-nexus-bg border border-nexus-border hover:border-nexus-borderStrong text-nexus-text text-xs font-medium rounded-sm transition-colors"
              >
                Return to 3D Studio
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-nexus-bg">
      <section className="border-b border-nexus-border bg-nexus-surface">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 py-10">
          <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-accent">
            Hardware Fulfillment · Demonstration Checkout
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-nexus-text mt-1">
            Cart & Checkout
          </h1>
        </div>
      </section>

      <section className="max-w-[1600px] w-full mx-auto px-6 sm:px-10 py-10 flex-1">
        {cart.length === 0 ? (
          <div className="p-12 border border-nexus-border bg-nexus-surface rounded-sm text-center space-y-4">
            <ShoppingBag className="w-8 h-8 text-nexus-dim mx-auto" />
            <p className="text-base font-medium text-nexus-text">Your cart is empty.</p>
            <p className="text-xs text-nexus-muted">
              Configure a full workstation in the 3D Studio or add individual components from the Catalog.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link
                href="/configurator"
                className="px-4 py-2 bg-nexus-accent text-nexus-bg text-xs font-semibold rounded-sm"
              >
                Open 3D Configurator
              </Link>
              <Link
                href="/catalog"
                className="px-4 py-2 bg-nexus-bg border border-nexus-border text-xs text-nexus-text rounded-sm"
              >
                Browse Catalog
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-7 space-y-4">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="p-4 sm:p-5 bg-nexus-surface border border-nexus-border rounded-sm flex flex-col sm:flex-row gap-4 justify-between"
                >
                  <div className="flex gap-4">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-24 h-20 object-cover rounded-sm border border-nexus-border shrink-0"
                    />
                    <div className="space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-nexus-accent">
                        {item.type === "workspace-bundle"
                          ? "3D Configured Workspace"
                          : "Hardware Unit"}
                      </span>
                      <h2 className="text-base font-semibold text-nexus-text">
                        {item.title}
                      </h2>
                      <p className="text-xs text-nexus-muted">{item.subtitle}</p>
                      {item.itemSummary && item.itemSummary.length > 0 && (
                        <ul className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-0.5 text-[11px] font-mono text-nexus-dim">
                          {item.itemSummary.slice(0, 8).map((s, idx) => (
                            <li key={idx} className="truncate">
                              · {s}
                            </li>
                          ))}
                          {item.itemSummary.length > 8 && (
                            <li>+ {item.itemSummary.length - 8} more items</li>
                          )}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                    <span className="font-mono text-sm font-semibold text-nexus-text">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center border border-nexus-border bg-nexus-bg rounded-sm">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, -1)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-nexus-muted hover:text-nexus-text"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 font-mono text-xs text-nexus-text">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, 1)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-nexus-muted hover:text-nexus-text"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label="Remove item"
                        className="p-1.5 text-nexus-dim hover:text-nexus-danger"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary & Demo Checkout Form */}
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 bg-nexus-surface border border-nexus-border rounded-sm space-y-5">
                <h2 className="text-base font-semibold text-nexus-text">
                  Delivery & Order Summary
                </h2>

                {/* Delivery tier */}
                <div className="space-y-2">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim block">
                    Fulfillment Tier
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={() => setShippingMethod("standard")}
                      className={`p-3 rounded-sm border text-left flex justify-between items-center text-xs ${
                        shippingMethod === "standard"
                          ? "border-nexus-accent bg-nexus-accentMuted"
                          : "border-nexus-border bg-nexus-bg"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Truck className="w-3.5 h-3.5 text-nexus-accent" />
                        Standard Insured Freight
                      </span>
                      <span className="font-mono">
                        {netSubtotal >= 1500 ? "FREE" : "$45"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShippingMethod("white-glove")}
                      className={`p-3 rounded-sm border text-left flex justify-between items-center text-xs ${
                        shippingMethod === "white-glove"
                          ? "border-nexus-accent bg-nexus-accentMuted"
                          : "border-nexus-border bg-nexus-bg"
                      }`}
                    >
                      <span>White-Glove Room Assembly & Calibration</span>
                      <span className="font-mono">$149</span>
                    </button>
                  </div>
                </div>

                {/* Promo Code */}
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (NEXUS10 or LAUNCH150)"
                    className="flex-1 bg-nexus-bg border border-nexus-border focus:border-nexus-accent px-3 py-2 text-xs font-mono text-nexus-text rounded-sm outline-none uppercase"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 bg-nexus-elevated border border-nexus-borderStrong text-xs font-medium rounded-sm hover:border-nexus-accent"
                  >
                    Apply
                  </button>
                </form>

                {/* Pricing breakdown */}
                <div className="space-y-1.5 font-mono text-xs pt-2 border-t border-nexus-border">
                  <div className="flex justify-between text-nexus-muted">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-nexus-success">
                      <span>Promo ({appliedPromo})</span>
                      <span>-{formatCurrency(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-nexus-muted">
                    <span>Shipping</span>
                    <span>{shippingCost === 0 ? "FREE" : formatCurrency(shippingCost)}</span>
                  </div>
                  <div className="flex justify-between text-nexus-muted">
                    <span>Est. Tax (8.25%)</span>
                    <span>{formatCurrency(tax)}</span>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-nexus-text pt-2 border-t border-nexus-border">
                    <span>Total (Demo)</span>
                    <span className="text-nexus-accent">{formatCurrency(total)}</span>
                  </div>
                </div>

                {/* Shipping Form */}
                <form onSubmit={handlePlaceOrder} className="space-y-3 pt-2 border-t border-nexus-border">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-nexus-dim">
                    Shipping Information (Demonstration Only)
                  </p>
                  {formError && (
                    <div className="p-2.5 bg-nexus-danger/10 border border-nexus-danger/40 rounded-sm flex items-center gap-2 text-xs text-nexus-danger">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {formError}
                    </div>
                  )}
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-nexus-bg border border-nexus-border focus:border-nexus-accent px-3 py-2 text-xs text-nexus-text rounded-sm outline-none"
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full bg-nexus-bg border border-nexus-border focus:border-nexus-accent px-3 py-2 text-xs text-nexus-text rounded-sm outline-none"
                  />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street Address"
                    className="w-full bg-nexus-bg border border-nexus-border focus:border-nexus-accent px-3 py-2 text-xs text-nexus-text rounded-sm outline-none"
                  />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City, State, Postal Code"
                    className="w-full bg-nexus-bg border border-nexus-border focus:border-nexus-accent px-3 py-2 text-xs text-nexus-text rounded-sm outline-none"
                  />

                  <div className="p-2.5 bg-nexus-bg border border-nexus-border rounded-sm font-mono text-[10px] text-nexus-dim">
                    DEMO NOTICE: No real payment card is collected or processed. Clicking Place Demonstration Order logs a sample order to your dashboard.
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-nexus-accent hover:bg-nexus-accentHover text-nexus-bg text-xs font-semibold rounded-sm transition-colors"
                  >
                    Place Demonstration Order · {formatCurrency(total)}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
