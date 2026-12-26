import { getProductById, PC_COMPONENTS } from "@/data/catalog";
import {
  PricingBreakdown,
  PricingDiscount,
  PricingLineItem,
  WorkspaceConfig,
} from "@/types/nexus";

export function calculateWorkspacePricing(config: WorkspaceConfig): PricingBreakdown {
  const lineItems: PricingLineItem[] = [];
  const pcComponentItems: PricingLineItem[] = [];

  for (const placed of config.items) {
    const product = getProductById(placed.productId);
    if (!product) continue;

    const variant = product.variants.find((v) => v.id === placed.variantId) ?? product.variants[0];
    const material =
      product.materials.find((m) => m.id === placed.materialId) ?? product.materials[0];

    const basePrice = product.price;
    const variantDelta = variant?.priceDelta ?? 0;
    const materialDelta = material?.priceDelta ?? 0;
    const unitTotal = basePrice + variantDelta + materialDelta;

    lineItems.push({
      instanceId: placed.instanceId,
      productId: product.id,
      name: product.name,
      category: product.category,
      variantName: variant?.name ?? "Standard",
      materialName: material?.name ?? "Standard",
      basePrice,
      variantDelta,
      materialDelta,
      unitTotal,
      quantity: 1,
    });
  }

  // Include internal PC components if a PC case is placed in the workspace
  const hasPCCase = config.items.some((i) => getProductById(i.productId)?.role === "pc-case");
  if (hasPCCase) {
    const mb = PC_COMPONENTS.motherboards.find((m) => m.id === config.pcBuild.motherboardId);
    const gpu = PC_COMPONENTS.gpus.find((g) => g.id === config.pcBuild.gpuId);
    const cooler = PC_COMPONENTS.coolers.find((c) => c.id === config.pcBuild.coolerId);
    const psu = PC_COMPONENTS.psus.find((p) => p.id === config.pcBuild.psuId);

    const parts = [
      mb && { id: mb.id, name: mb.name, price: mb.price, spec: mb.formFactor },
      gpu && { id: gpu.id, name: gpu.name, price: gpu.price, spec: `${gpu.lengthMm}mm` },
      cooler && { id: cooler.id, name: cooler.name, price: cooler.price, spec: `${cooler.radiatorMm}mm` },
      psu && { id: psu.id, name: psu.name, price: psu.price, spec: `${psu.wattage}W` },
    ].filter(Boolean) as Array<{ id: string; name: string; price: number; spec: string }>;

    for (const part of parts) {
      pcComponentItems.push({
        instanceId: `pc-part-${part.id}`,
        productId: part.id,
        name: part.name,
        category: "pcs",
        variantName: part.spec,
        materialName: "Internal Hardware",
        basePrice: part.price,
        variantDelta: 0,
        materialDelta: 0,
        unitTotal: part.price,
        quantity: 1,
      });
    }
  }

  const allItems = [...lineItems, ...pcComponentItems];
  const baseSubtotal = allItems.reduce((sum, item) => sum + item.basePrice * item.quantity, 0);
  const upgradeAndMaterialTotal = allItems.reduce(
    (sum, item) => sum + (item.variantDelta + item.materialDelta) * item.quantity,
    0
  );
  const grossSubtotal = baseSubtotal + upgradeAndMaterialTotal;

  // Promotional & bundle rules
  const discounts: PricingDiscount[] = [];
  const categoriesPresent = new Set(lineItems.map((i) => i.category));

  // Complete Station Bundle (Desk + Chair + Monitor + Peripherals) -> 6% bundle savings
  if (
    categoriesPresent.has("desks") &&
    categoriesPresent.has("chairs") &&
    categoriesPresent.has("monitors") &&
    categoriesPresent.has("peripherals")
  ) {
    const amount = Math.round(grossSubtotal * 0.06);
    discounts.push({
      id: "bundle-complete-station",
      label: "Complete Ecosystem Bundle (6%)",
      amount,
      description: "Desk + Seating + Display + Input suite discount",
    });
  }

  // Audio Pairing (Headphones or DAC + Speakers or Mic) -> $65 studio pairing credit
  if (categoriesPresent.has("audio") && categoriesPresent.has("speakers-mics")) {
    discounts.push({
      id: "bundle-audio-studio",
      label: "Studio Acoustic Pairing",
      amount: 65,
      description: "Headphone/DAC + Studio Monitor/Mic synergy credit",
    });
  }

  // Promo code support
  const normalizedCode = config.promoCode.trim().toUpperCase();
  if (normalizedCode === "NEXUS10" || normalizedCode === "STUDIO10") {
    const remaining = Math.max(
      0,
      grossSubtotal - discounts.reduce((s, d) => s + d.amount, 0)
    );
    discounts.push({
      id: "promo-code",
      label: `Code ${normalizedCode} (10% Off)`,
      amount: Math.round(remaining * 0.1),
      description: "Applied promotional code",
    });
  } else if (normalizedCode === "LAUNCH150") {
    discounts.push({
      id: "promo-code",
      label: "Code LAUNCH150",
      amount: Math.min(150, grossSubtotal),
      description: "Flat $150 architectural credit",
    });
  }

  const discountTotal = Math.min(
    grossSubtotal,
    discounts.reduce((sum, d) => sum + d.amount, 0)
  );
  const netSubtotal = Math.max(0, grossSubtotal - discountTotal);

  const hasDesk = categoriesPresent.has("desks");
  const shippingEstimate =
    netSubtotal === 0 ? 0 : netSubtotal >= 1500 ? 0 : hasDesk ? 89 : 25;
  const shippingLabel =
    netSubtotal === 0
      ? "—"
      : shippingEstimate === 0
        ? "Complimentary Freight"
        : hasDesk
          ? "Standard Desk Freight"
          : "Insured Parcel";

  const taxEstimate = Math.round(netSubtotal * 0.0825);
  const total = netSubtotal + shippingEstimate + taxEstimate;

  return {
    lineItems,
    pcComponentItems,
    baseSubtotal,
    upgradeAndMaterialTotal,
    grossSubtotal,
    discounts,
    discountTotal,
    netSubtotal,
    shippingEstimate,
    shippingLabel,
    taxEstimate,
    total,
    itemCount: allItems.length,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}
