"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Box, CheckCircle2, ShoppingBag, ShieldCheck } from "lucide-react";
import { getCategoryMeta, getProductById, getProductBySlug } from "@/data/catalog";
import { formatCurrency } from "@/lib/engine/pricing";
import { useNexusStore } from "@/store/useNexusStore";
import dynamic from "next/dynamic";
import { Footer } from "@/components/layout/Footer";

const ProductStage3D = dynamic(
  () => import("@/components/configurator/ProductStage3D").then((m) => m.ProductStage3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[340px] flex items-center justify-center bg-[#111316] border border-nexus-border rounded-sm font-mono text-xs text-nexus-muted">
        Loading 3D turntable...
      </div>
    ),
  }
);

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const product = getProductBySlug(params.slug);

  const addProductToWorkspace = useNexusStore((s) => s.addProductToWorkspace);
  const addProductToCart = useNexusStore((s) => s.addProductToCart);

  const [variantId, setVariantId] = useState(product?.variants[0]?.id ?? "");
  const [materialId, setMaterialId] = useState(product?.materials[0]?.id ?? "");
  const [viewTab, setViewTab] = useState<"3d" | "photo">("3d");

  if (!product) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-4">
        <p className="text-lg font-semibold">Hardware unit not found</p>
        <Link href="/catalog" className="text-xs font-mono text-nexus-accent hover:underline">
          ← Return to Catalog
        </Link>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const activeMaterial =
    product.materials.find((m) => m.id === materialId) ?? product.materials[0];

  const finalPrice =
    product.price +
    (activeVariant?.priceDelta ?? 0) +
    (activeMaterial?.priceDelta ?? 0);

  const categoryMeta = getCategoryMeta(product.category);
  const related = product.relatedIds
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="flex-1 flex flex-col bg-nexus-bg">
      <div className="max-w-[1600px] w-full mx-auto px-6 sm:px-10 py-8 space-y-12 flex-1">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 font-mono text-xs text-nexus-dim">
          <Link
            href="/catalog"
            className="hover:text-nexus-text flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Catalog
          </Link>
          <span>/</span>
          <Link
            href={`/catalog?category=${product.category}`}
            className="hover:text-nexus-text"
          >
            {categoryMeta.label}
          </Link>
          <span>/</span>
          <span className="text-nexus-text">{product.sku}</span>
        </div>

        {/* Main 2-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Interactive 3D Stage + Photo Toggle */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <div className="inline-flex border border-nexus-border rounded-sm bg-nexus-surface p-0.5">
                <button
                  type="button"
                  onClick={() => setViewTab("3d")}
                  className={`px-3 py-1.5 text-xs font-mono rounded-sm transition-colors ${
                    viewTab === "3d"
                      ? "bg-nexus-accent text-nexus-bg font-medium"
                      : "text-nexus-muted hover:text-nexus-text"
                  }`}
                >
                  Interactive 3D Model
                </button>
                <button
                  type="button"
                  onClick={() => setViewTab("photo")}
                  className={`px-3 py-1.5 text-xs font-mono rounded-sm transition-colors ${
                    viewTab === "photo"
                      ? "bg-nexus-elevated text-nexus-text"
                      : "text-nexus-muted hover:text-nexus-text"
                  }`}
                >
                  Studio Context
                </button>
              </div>
              <span className="font-mono text-[11px] text-nexus-dim">
                {product.dimensionsCm.width} × {product.dimensionsCm.depth} ×{" "}
                {product.dimensionsCm.height} cm · {product.weightKg} kg
              </span>
            </div>

            <div className="h-[420px] sm:h-[500px]">
              {viewTab === "3d" ? (
                <ProductStage3D product={product} material={activeMaterial} />
              ) : (
                <div className="w-full h-full border border-nexus-border rounded-sm overflow-hidden bg-nexus-surface">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right: Configurator Options, Specs, Compatibility */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2 border-b border-nexus-border pb-5">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-nexus-accent">{product.sku}</span>
                <span className="text-nexus-success">
                  {product.availability === "in-stock" ? "In Stock" : "Low Stock"} · ★{" "}
                  {product.rating} ({product.reviewCount})
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-nexus-text">
                {product.name}
              </h1>
              <p className="text-sm text-nexus-muted leading-relaxed">
                {product.description}
              </p>
              <p className="font-mono text-2xl font-semibold text-nexus-text pt-2">
                {formatCurrency(finalPrice)}
              </p>
            </div>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-dim">
                  Select Variant
                </p>
                <div className="grid grid-cols-1 gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantId(v.id)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-sm border text-xs transition-colors ${
                        activeVariant?.id === v.id
                          ? "border-nexus-accent bg-nexus-accentMuted text-nexus-text"
                          : "border-nexus-border bg-nexus-surface text-nexus-muted hover:text-nexus-text"
                      }`}
                    >
                      <span className="font-medium">{v.name}</span>
                      <span className="font-mono">
                        {v.priceDelta === 0
                          ? "Base"
                          : v.priceDelta > 0
                            ? `+${formatCurrency(v.priceDelta)}`
                            : formatCurrency(v.priceDelta)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Material & Finish */}
            {product.materials.length > 0 && (
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-dim">
                  Finish & Material: <span className="text-nexus-text">{activeMaterial?.name}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.materials.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMaterialId(m.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-sm border text-xs transition-colors ${
                        activeMaterial?.id === m.id
                          ? "border-nexus-accent bg-nexus-accentMuted text-nexus-text"
                          : "border-nexus-border bg-nexus-surface text-nexus-muted hover:text-nexus-text"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-sm border border-white/25"
                        style={{ backgroundColor: m.hex }}
                      />
                      <span>{m.name}</span>
                      {m.priceDelta > 0 && (
                        <span className="font-mono text-[10px] text-nexus-dim">
                          +{formatCurrency(m.priceDelta)}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Action CTAs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  addProductToWorkspace(product.id);
                  router.push("/configurator");
                }}
                className="py-3 px-4 bg-nexus-accent hover:bg-nexus-accentHover text-nexus-bg text-xs font-semibold rounded-sm transition-colors flex items-center justify-center gap-2"
              >
                <Box className="w-4 h-4" />
                Add to 3D Workspace
              </button>
              <button
                type="button"
                onClick={() =>
                  addProductToCart(product.id, activeVariant?.id, activeMaterial?.id)
                }
                className="py-3 px-4 bg-nexus-surface hover:bg-nexus-elevated border border-nexus-borderStrong text-nexus-text text-xs font-semibold rounded-sm transition-colors flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Cart
              </button>
            </div>

            {/* Compatibility Notes */}
            <div className="p-4 bg-nexus-surface border border-nexus-border rounded-sm space-y-2">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-nexus-accent">
                <ShieldCheck className="w-3.5 h-3.5" />
                Compatibility Rules
              </div>
              <ul className="space-y-1.5">
                {product.compatibilityNotes.map((note) => (
                  <li
                    key={note}
                    className="flex items-start gap-2 text-xs text-nexus-muted"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-nexus-success shrink-0 mt-0.5" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Technical Specifications Table */}
            <div className="border border-nexus-border rounded-sm overflow-hidden bg-nexus-surface">
              <div className="px-4 py-2.5 border-b border-nexus-border font-mono text-[11px] uppercase tracking-wider text-nexus-dim">
                Technical Specifications
              </div>
              <table className="w-full text-xs">
                <tbody className="divide-y divide-nexus-border">
                  {Object.entries(product.specs).map(([k, v]) => (
                    <tr key={k}>
                      <td className="p-3 text-nexus-muted w-2/5">{k}</td>
                      <td className="p-3 font-mono text-nexus-text">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Related Hardware */}
        {related.length > 0 && (
          <section className="pt-8 border-t border-nexus-border space-y-5">
            <h2 className="text-lg font-semibold text-nexus-text">
              Engineered to pair with
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/catalog/${rel.slug}`}
                  className="p-4 bg-nexus-surface border border-nexus-border hover:border-nexus-accent rounded-sm transition-colors flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-nexus-text">{rel.name}</p>
                    <p className="text-xs text-nexus-muted mt-0.5 line-clamp-1">
                      {rel.tagline}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-nexus-accent shrink-0">
                    {formatCurrency(rel.price)}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  );
}
