"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Plus, ShoppingBag, LayoutGrid, List } from "lucide-react";
import { PRODUCT_CATEGORIES, PRODUCTS } from "@/data/catalog";
import { formatCurrency } from "@/lib/engine/pricing";
import { useNexusStore } from "@/store/useNexusStore";
import { Footer } from "@/components/layout/Footer";
import { ProductCategoryId } from "@/types/nexus";

function CatalogInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialCat =
    (searchParams.get("category") as ProductCategoryId | null) || "all";

  const [category, setCategory] = useState<ProductCategoryId | "all">(initialCat);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "weight">(
    "featured"
  );
  const [layout, setLayout] = useState<"grid" | "table">("grid");

  const addProductToWorkspace = useNexusStore((s) => s.addProductToWorkspace);
  const addProductToCart = useNexusStore((s) => s.addProductToCart);

  const filtered = useMemo(() => {
    const list = PRODUCTS.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "weight") return b.weightKg - a.weightKg;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [category, search, sortBy]);

  return (
    <div className="flex-1 flex flex-col bg-nexus-bg">
      {/* Header */}
      <section className="border-b border-nexus-border bg-nexus-surface">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-10 py-10 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-nexus-accent">
                Hardware Inventory · {PRODUCTS.length} Engineered Units
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-nexus-text mt-1">
                NEXUS Product Catalog
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-nexus-dim absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search SKU, name, specs..."
                  className="bg-nexus-bg border border-nexus-border focus:border-nexus-accent rounded-sm pl-9 pr-3 py-2 text-xs text-nexus-text placeholder:text-nexus-dim outline-none w-56 sm:w-64"
                />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort products"
                className="bg-nexus-bg border border-nexus-border rounded-sm px-3 py-2 text-xs text-nexus-text outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="weight">Weight: Heaviest First</option>
              </select>
              <div className="hidden sm:flex border border-nexus-border rounded-sm bg-nexus-bg">
                <button
                  type="button"
                  onClick={() => setLayout("grid")}
                  aria-label="Grid view"
                  className={`p-2 ${layout === "grid" ? "text-nexus-accent bg-nexus-elevated" : "text-nexus-muted"}`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLayout("table")}
                  aria-label="Spec table view"
                  className={`p-2 border-l border-nexus-border ${layout === "table" ? "text-nexus-accent bg-nexus-elevated" : "text-nexus-muted"}`}
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* 9 Category Filter Tabs */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={`px-3 py-1.5 text-xs font-mono rounded-sm border transition-colors ${
                category === "all"
                  ? "bg-nexus-accent text-nexus-bg border-nexus-accent font-medium"
                  : "bg-nexus-bg border-nexus-border text-nexus-muted hover:text-nexus-text"
              }`}
            >
              All Categories ({PRODUCTS.length})
            </button>
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-mono rounded-sm border transition-colors ${
                  category === cat.id
                    ? "bg-nexus-accent text-nexus-bg border-nexus-accent font-medium"
                    : "bg-nexus-bg border-nexus-border text-nexus-muted hover:text-nexus-text"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="max-w-[1600px] w-full mx-auto px-6 sm:px-10 py-10 flex-1">
        {filtered.length === 0 ? (
          <div className="p-12 text-center border border-nexus-border bg-nexus-surface rounded-sm space-y-2">
            <p className="text-sm font-medium text-nexus-text">
              No hardware found matching your filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setSearch("");
              }}
              className="text-xs font-mono text-nexus-accent hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : layout === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((product) => (
              <article
                key={product.id}
                className="bg-nexus-surface border border-nexus-border hover:border-nexus-borderStrong rounded-sm overflow-hidden flex flex-col transition-colors"
              >
                <Link
                  href={`/catalog/${product.slug}`}
                  className="aspect-[16/10] bg-nexus-bg relative overflow-hidden block group"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-nexus-bg/90 border border-nexus-border font-mono text-[10px] text-nexus-muted rounded-sm">
                      {product.sku}
                    </span>
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] rounded-sm border ${
                        product.availability === "in-stock"
                          ? "bg-nexus-bg/90 border-nexus-success/40 text-nexus-success"
                          : "bg-nexus-bg/90 border-nexus-warning/40 text-nexus-warning"
                      }`}
                    >
                      {product.availability === "in-stock" ? "In Stock" : "Low Stock"}
                    </span>
                  </div>
                </Link>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/catalog/${product.slug}`}
                        className="text-base font-semibold text-nexus-text hover:text-nexus-accent transition-colors"
                      >
                        {product.name}
                      </Link>
                      <span className="font-mono text-sm font-semibold text-nexus-text shrink-0">
                        {formatCurrency(product.price)}
                      </span>
                    </div>
                    <p className="text-xs text-nexus-muted mt-1 leading-relaxed">
                      {product.tagline}
                    </p>

                    {/* Material Swatch Preview */}
                    <div className="flex items-center gap-1.5 mt-3">
                      {product.materials.map((m) => (
                        <span
                          key={m.id}
                          title={m.name}
                          className="w-3.5 h-3.5 rounded-sm border border-white/20"
                          style={{ backgroundColor: m.hex }}
                        />
                      ))}
                      <span className="font-mono text-[10px] text-nexus-dim ml-1">
                        {product.dimensionsCm.width}×{product.dimensionsCm.depth}cm ·{" "}
                        {product.weightKg}kg
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-nexus-border">
                    <button
                      type="button"
                      onClick={() => {
                        addProductToWorkspace(product.id);
                        router.push("/configurator");
                      }}
                      className="py-2 px-3 bg-nexus-elevated hover:bg-nexus-accent hover:text-nexus-bg border border-nexus-borderStrong hover:border-nexus-accent text-xs font-medium rounded-sm transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      3D Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => addProductToCart(product.id)}
                      className="py-2 px-3 bg-nexus-bg hover:bg-nexus-elevated border border-nexus-border text-xs font-medium text-nexus-text rounded-sm transition-colors flex items-center justify-center gap-1.5"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-nexus-muted" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-nexus-border bg-nexus-surface rounded-sm overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-nexus-border bg-nexus-bg font-mono text-[10px] uppercase tracking-wider text-nexus-dim">
                <tr>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Product</th>
                  <th className="p-3">Dimensions</th>
                  <th className="p-3">Weight</th>
                  <th className="p-3">Price</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-nexus-border">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-nexus-elevated/40">
                    <td className="p-3 font-mono text-nexus-dim">{p.sku}</td>
                    <td className="p-3">
                      <Link
                        href={`/catalog/${p.slug}`}
                        className="font-semibold text-nexus-text hover:text-nexus-accent"
                      >
                        {p.name}
                      </Link>
                      <p className="text-[11px] text-nexus-muted">{p.tagline}</p>
                    </td>
                    <td className="p-3 font-mono text-nexus-muted">
                      {p.dimensionsCm.width}×{p.dimensionsCm.depth}×{p.dimensionsCm.height} cm
                    </td>
                    <td className="p-3 font-mono text-nexus-muted">{p.weightKg} kg</td>
                    <td className="p-3 font-mono font-semibold text-nexus-text">
                      {formatCurrency(p.price)}
                    </td>
                    <td className="p-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          addProductToWorkspace(p.id);
                          router.push("/configurator");
                        }}
                        className="px-2.5 py-1 bg-nexus-elevated hover:bg-nexus-accent hover:text-nexus-bg rounded-sm font-mono text-[11px]"
                      >
                        + 3D
                      </button>
                      <button
                        type="button"
                        onClick={() => addProductToCart(p.id)}
                        className="px-2.5 py-1 border border-nexus-border hover:border-nexus-borderStrong rounded-sm font-mono text-[11px]"
                      >
                        Cart
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}

export default function CatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center bg-nexus-bg font-mono text-xs text-nexus-muted">
          Loading NEXUS Hardware Catalog...
        </div>
      }
    >
      <CatalogInner />
    </Suspense>
  );
}
