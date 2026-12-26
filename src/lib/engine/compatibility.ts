import { getProductById, PC_COMPONENTS } from "@/data/catalog";
import { CompatibilityIssue, PlacedItem, Product, WorkspaceConfig } from "@/types/nexus";

export function getResolvedDimensionsCm(item: PlacedItem, product: Product) {
  const variant = product.variants.find((v) => v.id === item.variantId);
  return variant?.dimensionsOverrideCm ?? product.dimensionsCm;
}

export function getDeskFootprint(config: WorkspaceConfig): {
  deskItem: PlacedItem | null;
  deskProduct: Product | null;
  widthCm: number;
  depthCm: number;
  maxLoadKg: number;
} {
  const deskItem =
    config.items.find((it) => getProductById(it.productId)?.role === "desk") ?? null;
  const deskProduct = deskItem ? getProductById(deskItem.productId) ?? null : null;

  if (!deskItem || !deskProduct) {
    return {
      deskItem: null,
      deskProduct: null,
      widthCm: 160,
      depthCm: 80,
      maxLoadKg: 120,
    };
  }

  const dims = getResolvedDimensionsCm(deskItem, deskProduct);
  return {
    deskItem,
    deskProduct,
    widthCm: dims.width,
    depthCm: dims.depth,
    maxLoadKg: deskProduct.compatibility.maxLoadKg ?? 120,
  };
}

export function validateWorkspaceCompatibility(config: WorkspaceConfig): CompatibilityIssue[] {
  const issues: CompatibilityIssue[] = [];
  const { deskItem, deskProduct, widthCm, depthCm, maxLoadKg } = getDeskFootprint(config);

  if (!deskItem || !deskProduct) {
    issues.push({
      id: "missing-desk",
      severity: "error",
      category: "placement",
      title: "No desk frame selected",
      message: "Add a NEXUS desk frame so surface area, weight capacity, and spatial mounts can be validated.",
      affectedInstanceIds: [],
      suggestedFix: {
        label: "Add NEXUS Monolith 160",
        actionType: "swap-product",
        targetProductId: "desk-monolith-160",
      },
    });
  }

  // Gather typed items
  const resolved = config.items
    .map((item) => ({ item, product: getProductById(item.productId) }))
    .filter((entry): entry is { item: PlacedItem; product: Product } => Boolean(entry.product));

  const monitors = resolved.filter((r) => r.product.role === "monitor");
  const arms = resolved.filter((r) => r.product.role === "monitor-arm");
  const pcCases = resolved.filter((r) => r.product.role === "pc-case");
  const deskItems = resolved.filter((r) => r.product.placementSurface === "desk");

  // 1. Desk weight check
  const totalDeskWeightKg = deskItems.reduce((sum, r) => sum + r.product.weightKg, 0);
  if (totalDeskWeightKg > maxLoadKg) {
    issues.push({
      id: "desk-overweight",
      severity: "error",
      category: "desk-space",
      title: "Desk lift capacity exceeded",
      message: `Current desktop gear weighs ${totalDeskWeightKg.toFixed(1)} kg, exceeding ${deskProduct?.name ?? "desk"} limit of ${maxLoadKg} kg.`,
      affectedInstanceIds: deskItem ? [deskItem.instanceId] : [],
      suggestedFix: {
        label: "Upgrade to NEXUS Flagship 200",
        actionType: "upgrade-desk",
        targetProductId: "desk-studio-200",
      },
    });
  }

  // 2. Desk boundary & surface space checks
  const halfW = widthCm / 200; // meters
  const halfD = depthCm / 200; // meters

  for (const { item, product } of deskItems) {
    if (product.compatibility.requiresDeskMinWidthCm && widthCm < product.compatibility.requiresDeskMinWidthCm) {
      issues.push({
        id: `min-width-${item.instanceId}`,
        severity: "warning",
        category: "desk-space",
        title: `${product.name} tight on ${widthCm}cm desk`,
        message: `${product.name} recommends at least a ${product.compatibility.requiresDeskMinWidthCm} cm wide desk for balanced clearance.`,
        affectedInstanceIds: [item.instanceId],
        suggestedFix: {
          label: "Upgrade to Monolith 160",
          actionType: "upgrade-desk",
          targetProductId: "desk-monolith-160",
        },
      });
    }

    if (product.compatibility.ignoresDeskCollision) continue;

    const dims = getResolvedDimensionsCm(item, product);
    // Speakers are rendered as a left/right pair centered around x, check outer edges
    const itemHalfW = product.role === "speakers" ? 0.62 : dims.width / 200;
    const itemHalfD = dims.depth / 200;

    if (
      Math.abs(item.position[0]) + itemHalfW > halfW + 0.03 ||
      Math.abs(item.position[2]) + itemHalfD > halfD + 0.03
    ) {
      issues.push({
        id: `bounds-${item.instanceId}`,
        severity: "error",
        category: "desk-space",
        title: `${product.name} overhangs desk edge`,
        message: `At ${(item.position[0] * 100).toFixed(0)}cm X, ${product.name} (${dims.width}cm wide) extends past the ${widthCm} × ${depthCm}cm desk boundary.`,
        affectedInstanceIds: [item.instanceId],
        suggestedFix: widthCm < 200
          ? {
              label: "Upgrade to 200cm Flagship Desk",
              actionType: "upgrade-desk",
              targetProductId: "desk-studio-200",
            }
          : undefined,
      });
    }
  }

  // 3. 2D collision checks between solid desktop objects (exclude monitor+arm, desk-mat, light bar, speakers pair)
  const collidableDeskItems = deskItems.filter(
    ({ product }) =>
      !product.compatibility.ignoresDeskCollision &&
      product.role !== "speakers" &&
      product.role !== "monitor"
  );

  for (let i = 0; i < collidableDeskItems.length; i++) {
    for (let j = i + 1; j < collidableDeskItems.length; j++) {
      const a = collidableDeskItems[i];
      const b = collidableDeskItems[j];
      // Keyboards & mice can share space cleanly near each other, only flag real overlap
      const aDims = getResolvedDimensionsCm(a.item, a.product);
      const bDims = getResolvedDimensionsCm(b.item, b.product);
      const overlapX =
        Math.abs(a.item.position[0] - b.item.position[0]) <
        (aDims.width + bDims.width) / 200 - 0.02;
      const overlapZ =
        Math.abs(a.item.position[2] - b.item.position[2]) <
        (aDims.depth + bDims.depth) / 200 - 0.02;

      if (overlapX && overlapZ) {
        issues.push({
          id: `collision-${a.item.instanceId}-${b.item.instanceId}`,
          severity: "warning",
          category: "desk-space",
          title: `Physical overlap: ${a.product.name} & ${b.product.name}`,
          message: `Drag either object in the 3D scene or adjust X/Z coordinates to create clearance.`,
          affectedInstanceIds: [a.item.instanceId, b.item.instanceId],
        });
      }
    }
  }

  // 4. Monitor <-> Monitor Arm compatibility
  if (monitors.length > 0 && arms.length > 0) {
    const totalArmSlots = arms.reduce((sum, a) => sum + (a.product.compatibility.armSlots ?? 1), 0);
    if (monitors.length > totalArmSlots) {
      issues.push({
        id: "arm-slots-insufficient",
        severity: "warning",
        category: "monitor-arm",
        title: "Insufficient monitor arm mounts",
        message: `You have ${monitors.length} monitors but only ${totalArmSlots} articulated arm slot(s). Add a DUAL-AXIS arm or second mount.`,
        affectedInstanceIds: [...monitors.map((m) => m.item.instanceId), ...arms.map((a) => a.item.instanceId)],
        suggestedFix: {
          label: "Switch to DUAL-AXIS Arm",
          actionType: "swap-product",
          targetProductId: "arm-dual-axis",
          targetInstanceId: arms[0].item.instanceId,
        },
      });
    }

    // Check every monitor against available arms
    for (const mon of monitors) {
      const weight = mon.product.weightKg;
      const inches = mon.product.compatibility.screenInches ?? 27;
      const vesa = mon.product.compatibility.vesaMount ?? "100x100";

      const compatibleArm = arms.find((arm) => {
        const maxLoad = arm.product.compatibility.maxArmLoadKg ?? 10;
        const maxInch = arm.product.compatibility.maxScreenInches ?? 34;
        const vesaList = arm.product.compatibility.supportedVesa ?? ["100x100"];
        return weight <= maxLoad && inches <= maxInch && vesaList.includes(vesa);
      });

      if (!compatibleArm) {
        const firstArm = arms[0];
        issues.push({
          id: `arm-overload-${mon.item.instanceId}`,
          severity: "error",
          category: "monitor-arm",
          title: `Monitor exceeds ${firstArm.product.name} rating`,
          message: `${mon.product.name} (${weight} kg, ${inches}") exceeds ${firstArm.product.name} limit (${firstArm.product.compatibility.maxArmLoadKg} kg, max ${firstArm.product.compatibility.maxScreenInches}").`,
          affectedInstanceIds: [mon.item.instanceId, firstArm.item.instanceId],
          suggestedFix: {
            label: "Upgrade to TITAN 16kg Heavy Arm",
            actionType: "swap-product",
            targetProductId: "arm-titan-heavy",
            targetInstanceId: firstArm.item.instanceId,
          },
        });
      }
    }
  }

  // 5. Light bar requires monitor
  const lightBars = resolved.filter((r) => r.product.role === "lighting-bar");
  if (lightBars.length > 0 && monitors.length === 0) {
    issues.push({
      id: "halo-needs-monitor",
      severity: "warning",
      category: "placement",
      title: "HALO Light Bar has no monitor mount",
      message: "HALO Asymmetric Light Bar clamps directly onto a display bezel. Add a monitor or remove the bar.",
      affectedInstanceIds: lightBars.map((l) => l.item.instanceId),
      suggestedFix: {
        label: 'Add VISION 34" QD-OLED',
        actionType: "swap-product",
        targetProductId: "monitor-vision-34",
      },
    });
  }

  // 6. PC Case <-> Internal Components Rules
  if (pcCases.length > 0) {
    const activeCase = pcCases[0];
    const mb = PC_COMPONENTS.motherboards.find((m) => m.id === config.pcBuild.motherboardId);
    const gpu = PC_COMPONENTS.gpus.find((g) => g.id === config.pcBuild.gpuId);
    const cooler = PC_COMPONENTS.coolers.find((c) => c.id === config.pcBuild.coolerId);
    const psu = PC_COMPONENTS.psus.find((p) => p.id === config.pcBuild.psuId);

    const supportedFF = activeCase.product.compatibility.supportedFormFactors ?? [];
    if (mb && !supportedFF.includes(mb.formFactor)) {
      issues.push({
        id: "pc-mobo-mismatch",
        severity: "error",
        category: "pc-hardware",
        title: `${mb.formFactor} board incompatible with ${activeCase.product.name}`,
        message: `${activeCase.product.name} only supports ${supportedFF.join(", ")}. Switch motherboard to Mini-ITX or upgrade chassis to FRAME-01 / MONOLITH-XL.`,
        affectedInstanceIds: [activeCase.item.instanceId],
        suggestedFix: {
          label: "Switch to FRAME-01 Mid-Tower",
          actionType: "swap-product",
          targetProductId: "pc-frame-01",
          targetInstanceId: activeCase.item.instanceId,
        },
      });
    }

    const maxGpuMm = activeCase.product.compatibility.maxGpuLengthMm ?? 320;
    if (gpu && gpu.lengthMm > maxGpuMm) {
      issues.push({
        id: "pc-gpu-length",
        severity: "error",
        category: "pc-hardware",
        title: `GPU (${gpu.lengthMm}mm) exceeds ${activeCase.product.name} clearance`,
        message: `${gpu.name} requires ${gpu.lengthMm} mm length, but ${activeCase.product.name} caps at ${maxGpuMm} mm.`,
        affectedInstanceIds: [activeCase.item.instanceId],
        suggestedFix: {
          label: "Upgrade Chassis to MONOLITH-XL",
          actionType: "swap-product",
          targetProductId: "pc-monolith-xl",
          targetInstanceId: activeCase.item.instanceId,
        },
      });
    }

    const maxRadMm = activeCase.product.compatibility.maxRadiatorMm ?? 240;
    if (cooler && cooler.radiatorMm > maxRadMm) {
      issues.push({
        id: "pc-cooler-rad",
        severity: "error",
        category: "pc-hardware",
        title: `${cooler.radiatorMm}mm radiator won't fit ${activeCase.product.name}`,
        message: `${cooler.name} exceeds ${activeCase.product.name}'s ${maxRadMm} mm max radiator envelope.`,
        affectedInstanceIds: [activeCase.item.instanceId],
        suggestedFix: {
          label: "Switch to CRYO-240 AIO",
          actionType: "swap-pc-part",
          targetProductId: "cool-240",
        },
      });
    }

    if (gpu && psu) {
      const requiredWatts = gpu.tdpWatts + 280; // CPU + platform + transient buffer
      if (psu.wattage < requiredWatts) {
        issues.push({
          id: "pc-psu-headroom",
          severity: "warning",
          category: "power",
          title: `PSU headroom tight (${psu.wattage}W vs ${requiredWatts}W recommended)`,
          message: `${gpu.name} peak transient load recommends at least ${requiredWatts}W capacity.`,
          affectedInstanceIds: [activeCase.item.instanceId],
          suggestedFix: {
            label: "Upgrade to VOLT-1000W",
            actionType: "swap-pc-part",
            targetProductId: "psu-1000",
          },
        });
      }
    }
  }

  return issues;
}
