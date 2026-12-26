"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getProductById, PRODUCT_CATEGORIES } from "@/data/catalog";
import { CURATED_PRESETS, DEFAULT_WORKSPACE_CONFIG, LIGHTING_THEMES } from "@/data/presets";
import { validateWorkspaceCompatibility, getDeskFootprint } from "@/lib/engine/compatibility";
import { calculateWorkspacePricing } from "@/lib/engine/pricing";
import {
  AudioExperienceConfig,
  CartItem,
  CompatibilityIssue,
  DemoOrder,
  LightingEnvironmentConfig,
  LightingZoneConfig,
  PCBuildSpec,
  PlacedItem,
  SavedConfiguration,
  WorkspaceConfig,
} from "@/types/nexus";

export type CameraPresetId = "overview" | "cockpit" | "desk" | "pc" | "audio" | "top";

interface ToastState {
  id: string;
  message: string;
  type: "success" | "warning" | "info";
}

interface NexusState {
  workspace: WorkspaceConfig;
  past: WorkspaceConfig[];
  future: WorkspaceConfig[];
  selectedInstanceId: string | null;
  activeCameraPreset: CameraPresetId;
  cameraTick: number;
  viewMode: "3d" | "2d-blueprint";
  snapToGrid: boolean;
  savedConfigurations: SavedConfiguration[];
  cart: CartItem[];
  orders: DemoOrder[];
  customerProfile: {
    name: string;
    email: string;
    studioRole: string;
    preferredUnit: "cm" | "in";
    defaultBackdrop: WorkspaceConfig["roomBackdrop"];
  };
  toast: ToastState | null;

  // Actions
  showToast: (message: string, type?: ToastState["type"]) => void;
  clearToast: () => void;
  selectItem: (instanceId: string | null) => void;
  setCameraPreset: (preset: CameraPresetId) => void;
  setViewMode: (mode: "3d" | "2d-blueprint") => void;
  setSnapToGrid: (snap: boolean) => void;

  addProductToWorkspace: (productId: string) => void;
  removeItem: (instanceId: string) => void;
  updateItemTransform: (
    instanceId: string,
    position: [number, number, number],
    rotationY?: number
  ) => void;
  updateItemVariant: (instanceId: string, variantId: string) => void;
  updateItemMaterial: (instanceId: string, materialId: string) => void;

  setDeskHeightCm: (heightCm: number) => void;
  setRoomBackdrop: (backdrop: WorkspaceConfig["roomBackdrop"]) => void;
  setWorkspaceName: (name: string) => void;
  setPromoCode: (code: string) => void;
  updatePCBuild: (patch: Partial<PCBuildSpec>) => void;

  setLightingMode: (mode: LightingEnvironmentConfig["mode"]) => void;
  setAmbientIntensity: (intensity: number) => void;
  applyLightingTheme: (themeId: string) => void;
  updateLightingZone: <K extends keyof LightingZoneConfig>(
    zone: K,
    patch: Partial<LightingZoneConfig[K]>
  ) => void;
  updateAudioConfig: (patch: Partial<AudioExperienceConfig>) => void;

  applyCompatibilityFix: (fix: NonNullable<CompatibilityIssue["suggestedFix"]>) => void;
  loadWorkspaceConfig: (config: WorkspaceConfig, label?: string) => void;
  resetWorkspace: () => void;
  undo: () => void;
  redo: () => void;

  saveCurrentConfiguration: (customName?: string, description?: string) => SavedConfiguration;
  deleteSavedConfiguration: (id: string) => void;
  duplicateSavedConfiguration: (id: string) => void;

  addCurrentSetupToCart: () => void;
  addProductToCart: (productId: string, variantId?: string, materialId?: string) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;

  placeDemoOrder: (payload: {
    customerName: string;
    shippingAddress: string;
    shippingMethod: "standard" | "white-glove";
    subtotal: number;
    discount: number;
    shipping: number;
    tax: number;
    total: number;
  }) => DemoOrder;

  updateProfile: (patch: Partial<NexusState["customerProfile"]>) => void;
}

const cloneConfig = (cfg: WorkspaceConfig): WorkspaceConfig =>
  JSON.parse(JSON.stringify(cfg));

const createInitialSavedConfigs = (): SavedConfiguration[] => {
  return CURATED_PRESETS.slice(0, 2).map((preset, idx) => {
    const pricing = calculateWorkspacePricing(preset.config);
    const issues = validateWorkspaceCompatibility(preset.config);
    const hasErr = issues.some((i) => i.severity === "error");
    const hasWarn = issues.some((i) => i.severity === "warning");
    return {
      id: `saved-seed-${idx + 1}`,
      name: preset.title,
      description: preset.subtitle,
      updatedAt: idx === 0 ? "2026-12-20T14:20:00Z" : "2026-12-23T09:45:00Z",
      thumbnail: preset.image,
      config: cloneConfig(preset.config),
      cachedTotal: pricing.total,
      compatibilityStatus: hasErr ? "conflicts" : hasWarn ? "warnings" : "verified",
    };
  });
};

const SEED_ORDERS: DemoOrder[] = [
  {
    orderNumber: "NX-2026-4812",
    placedAt: "2026-12-12T16:10:00Z",
    status: "Shipped (Demo)",
    shippingMethod: "standard",
    customerName: "Alex Mercer",
    shippingAddress: "742 Valencia St, San Francisco, CA 94110",
    subtotal: 424,
    discount: 0,
    shipping: 25,
    tax: 35,
    total: 484,
    items: [
      {
        id: "seed-order-item-1",
        type: "product",
        title: "KBD-75 Gasket Mechanical",
        subtitle: "NEXUS Linear Obsidian Switches · Matte Carbon",
        image: "/images/hardware-macro.jpg",
        unitPrice: 265,
        quantity: 1,
        productId: "kbd-75-cnc",
      },
      {
        id: "seed-order-item-2",
        type: "product",
        title: "PULSE-01 Magnesium",
        subtitle: "Symmetrical Medium · Matte Carbon",
        image: "/images/hardware-macro.jpg",
        unitPrice: 159,
        quantity: 1,
        productId: "mouse-pulse-01",
      },
    ],
  },
];

export const useNexusStore = create<NexusState>()(
  persist(
    (set, get) => ({
      workspace: cloneConfig(DEFAULT_WORKSPACE_CONFIG),
      past: [],
      future: [],
      selectedInstanceId: null,
      activeCameraPreset: "overview",
      cameraTick: 0,
      viewMode: "3d",
      snapToGrid: true,
      savedConfigurations: createInitialSavedConfigs(),
      cart: [],
      orders: SEED_ORDERS,
      customerProfile: {
        name: "Alex Mercer",
        email: "alex.mercer@nexus-studio.demo",
        studioRole: "Principal Systems Architect",
        preferredUnit: "cm",
        defaultBackdrop: "acoustic-slat",
      },
      toast: null,

      showToast: (message, type = "info") => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set({ toast: { id, message, type } });
        setTimeout(() => {
          if (get().toast?.id === id) {
            set({ toast: null });
          }
        }, 3400);
      },

      clearToast: () => set({ toast: null }),

      selectItem: (instanceId) => set({ selectedInstanceId: instanceId }),

      setCameraPreset: (preset) =>
        set((s) => ({ activeCameraPreset: preset, cameraTick: s.cameraTick + 1 })),

      setViewMode: (mode) => set({ viewMode: mode }),

      setSnapToGrid: (snap) => set({ snapToGrid: snap }),

      addProductToWorkspace: (productId) => {
        const product = getProductById(productId);
        if (!product) return;
        const state = get();
        const prev = cloneConfig(state.workspace);
        const next = cloneConfig(state.workspace);

        const singletonRoles = new Set([
          "desk",
          "chair",
          "desk-mat",
          "lighting-bar",
          "lighting-strip",
          "lighting-wall",
          "cable-management",
          "speakers",
          "pc-case",
        ]);

        const newItem: PlacedItem = {
          instanceId: `inst-${product.role}-${Date.now().toString(36)}`,
          productId: product.id,
          variantId: product.variants[0]?.id ?? "default",
          materialId: product.materials[0]?.id ?? "matte-carbon",
          position: [...product.defaultPosition],
          rotationY: product.defaultRotationY,
        };

        if (singletonRoles.has(product.role)) {
          const existingIdx = next.items.findIndex(
            (it) => getProductById(it.productId)?.role === product.role
          );
          if (existingIdx !== -1) {
            const existing = next.items[existingIdx];
            // Keep custom position if replacing same category (except desk which stays 0,0,0)
            if (product.role !== "desk") {
              newItem.position = [...existing.position];
              newItem.rotationY = existing.rotationY;
            }
            next.items[existingIdx] = newItem;
          } else {
            next.items.push(newItem);
          }
        } else if (product.role === "monitor") {
          const existingMonitors = next.items.filter(
            (it) => getProductById(it.productId)?.role === "monitor"
          );
          if (existingMonitors.length === 1) {
            // Offset second monitor neatly to the left
            newItem.position = [-0.52, 0, -0.18];
            newItem.rotationY = 0.28;
          } else if (existingMonitors.length >= 2) {
            newItem.position = [0.52, 0, -0.18];
            newItem.rotationY = -0.28;
          }
          next.items.push(newItem);
        } else {
          // Slight horizontal nudge if another item sits at exact same coords
          const { widthCm } = getDeskFootprint(next);
          const maxOffset = Math.max(0.25, widthCm / 200 - 0.18);
          const countSame = next.items.filter((i) => i.productId === product.id).length;
          if (countSame > 0) {
            newItem.position[0] = Math.min(maxOffset, newItem.position[0] + countSame * 0.22);
          }
          next.items.push(newItem);
        }

        set({
          workspace: next,
          past: [...state.past.slice(-19), prev],
          future: [],
          selectedInstanceId: newItem.instanceId,
        });
        state.showToast(`${product.name} added to 3D workspace`, "success");
      },

      removeItem: (instanceId) => {
        const state = get();
        const item = state.workspace.items.find((i) => i.instanceId === instanceId);
        const product = item ? getProductById(item.productId) : null;
        if (product?.role === "desk") {
          state.showToast("Swap desk models instead of removing the primary desk frame.", "warning");
          return;
        }
        const prev = cloneConfig(state.workspace);
        const next = cloneConfig(state.workspace);
        next.items = next.items.filter((i) => i.instanceId !== instanceId);
        set({
          workspace: next,
          past: [...state.past.slice(-19), prev],
          future: [],
          selectedInstanceId:
            state.selectedInstanceId === instanceId ? null : state.selectedInstanceId,
        });
        if (product) {
          state.showToast(`Removed ${product.name}`, "info");
        }
      },

      updateItemTransform: (instanceId, position, rotationY) => {
        const state = get();
        const prev = cloneConfig(state.workspace);
        const next = cloneConfig(state.workspace);
        const idx = next.items.findIndex((i) => i.instanceId === instanceId);
        if (idx === -1) return;
        next.items[idx].position = position;
        if (typeof rotationY === "number") {
          next.items[idx].rotationY = rotationY;
        }
        set({
          workspace: next,
          past: [...state.past.slice(-19), prev],
          future: [],
        });
      },

      updateItemVariant: (instanceId, variantId) => {
        const state = get();
        const prev = cloneConfig(state.workspace);
        const next = cloneConfig(state.workspace);
        const item = next.items.find((i) => i.instanceId === instanceId);
        if (!item) return;
        item.variantId = variantId;
        set({
          workspace: next,
          past: [...state.past.slice(-19), prev],
          future: [],
        });
      },

      updateItemMaterial: (instanceId, materialId) => {
        const state = get();
        const prev = cloneConfig(state.workspace);
        const next = cloneConfig(state.workspace);
        const item = next.items.find((i) => i.instanceId === instanceId);
        if (!item) return;
        item.materialId = materialId;
        set({
          workspace: next,
          past: [...state.past.slice(-19), prev],
          future: [],
        });
      },

      setDeskHeightCm: (heightCm) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            deskHeightCm: Math.max(66, Math.min(125, heightCm)),
          },
        })),

      setRoomBackdrop: (backdrop) =>
        set((s) => ({
          workspace: { ...s.workspace, roomBackdrop: backdrop },
        })),

      setWorkspaceName: (name) =>
        set((s) => ({
          workspace: { ...s.workspace, name },
        })),

      setPromoCode: (code) =>
        set((s) => ({
          workspace: { ...s.workspace, promoCode: code },
        })),

      updatePCBuild: (patch) => {
        const state = get();
        const prev = cloneConfig(state.workspace);
        set({
          workspace: {
            ...state.workspace,
            pcBuild: { ...state.workspace.pcBuild, ...patch },
          },
          past: [...state.past.slice(-19), prev],
          future: [],
        });
      },

      setLightingMode: (mode) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            lighting: {
              ...s.workspace.lighting,
              mode,
              ambientIntensity: mode === "day" ? 0.85 : mode === "studio" ? 0.65 : 0.4,
            },
          },
        })),

      setAmbientIntensity: (ambientIntensity) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            lighting: { ...s.workspace.lighting, ambientIntensity },
          },
        })),

      applyLightingTheme: (themeId) => {
        const theme = LIGHTING_THEMES.find((t) => t.id === themeId);
        if (!theme) return;
        set((s) => ({
          workspace: {
            ...s.workspace,
            lighting: {
              mode: theme.mode,
              ambientIntensity: theme.ambientIntensity,
              presetId: theme.id,
              zones: {
                deskUnderglow: {
                  ...s.workspace.lighting.zones.deskUnderglow,
                  color: theme.deskUnderglow,
                },
                monitorBias: {
                  ...s.workspace.lighting.zones.monitorBias,
                  color: theme.monitorBias,
                },
                pcInternal: {
                  ...s.workspace.lighting.zones.pcInternal,
                  color: theme.pcInternal,
                },
                wallPanels: {
                  ...s.workspace.lighting.zones.wallPanels,
                  color: theme.wallPanels,
                },
              },
            },
          },
        }));
      },

      updateLightingZone: (zone, patch) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            lighting: {
              ...s.workspace.lighting,
              zones: {
                ...s.workspace.lighting.zones,
                [zone]: {
                  ...s.workspace.lighting.zones[zone],
                  ...patch,
                },
              },
            },
          },
        })),

      updateAudioConfig: (patch) =>
        set((s) => ({
          workspace: {
            ...s.workspace,
            audio: { ...s.workspace.audio, ...patch },
          },
        })),

      applyCompatibilityFix: (fix) => {
        const state = get();
        if (fix.actionType === "upgrade-desk" && fix.targetProductId) {
          state.addProductToWorkspace(fix.targetProductId);
        } else if (fix.actionType === "swap-product" && fix.targetProductId) {
          if (fix.targetInstanceId) {
            const target = getProductById(fix.targetProductId);
            if (!target) return;
            const prev = cloneConfig(state.workspace);
            const next = cloneConfig(state.workspace);
            const idx = next.items.findIndex((i) => i.instanceId === fix.targetInstanceId);
            if (idx !== -1) {
              next.items[idx] = {
                ...next.items[idx],
                productId: target.id,
                variantId: target.variants[0]?.id ?? "default",
                materialId: target.materials[0]?.id ?? "matte-carbon",
              };
              set({
                workspace: next,
                past: [...state.past.slice(-19), prev],
                future: [],
              });
              state.showToast(`Swapped to ${target.name}`, "success");
            }
          } else {
            state.addProductToWorkspace(fix.targetProductId);
          }
        } else if (fix.actionType === "swap-pc-part" && fix.targetProductId) {
          if (fix.targetProductId.startsWith("cool-")) {
            state.updatePCBuild({ coolerId: fix.targetProductId });
          } else if (fix.targetProductId.startsWith("psu-")) {
            state.updatePCBuild({ psuId: fix.targetProductId });
          }
          state.showToast("Updated PC component for compatibility", "success");
        }
      },

      loadWorkspaceConfig: (config, label) => {
        const state = get();
        const prev = cloneConfig(state.workspace);
        set({
          workspace: cloneConfig(config),
          past: [...state.past.slice(-19), prev],
          future: [],
          selectedInstanceId: null,
        });
        state.showToast(`Loaded "${label ?? config.name}"`, "success");
      },

      resetWorkspace: () => {
        const state = get();
        const prev = cloneConfig(state.workspace);
        set({
          workspace: cloneConfig(DEFAULT_WORKSPACE_CONFIG),
          past: [...state.past.slice(-19), prev],
          future: [],
          selectedInstanceId: null,
          activeCameraPreset: "overview",
          cameraTick: state.cameraTick + 1,
        });
        state.showToast("Workspace reset to default studio layout", "info");
      },

      undo: () => {
        const state = get();
        if (state.past.length === 0) return;
        const previous = state.past[state.past.length - 1];
        set({
          workspace: cloneConfig(previous),
          past: state.past.slice(0, -1),
          future: [cloneConfig(state.workspace), ...state.future.slice(0, 19)],
        });
      },

      redo: () => {
        const state = get();
        if (state.future.length === 0) return;
        const next = state.future[0];
        set({
          workspace: cloneConfig(next),
          past: [...state.past.slice(-19), cloneConfig(state.workspace)],
          future: state.future.slice(1),
        });
      },

      saveCurrentConfiguration: (customName, description) => {
        const state = get();
        const cfg = cloneConfig(state.workspace);
        if (customName?.trim()) {
          cfg.name = customName.trim();
        }
        const pricing = calculateWorkspacePricing(cfg);
        const issues = validateWorkspaceCompatibility(cfg);
        const hasErr = issues.some((i) => i.severity === "error");
        const hasWarn = issues.some((i) => i.severity === "warning");

        const entry: SavedConfiguration = {
          id: `saved-${Date.now().toString(36)}`,
          name: cfg.name,
          description:
            description?.trim() ||
            `${pricing.itemCount} components · ${cfg.deskHeightCm}cm elevation · ${cfg.lighting.mode} lighting`,
          updatedAt: new Date().toISOString(),
          thumbnail: "/images/hero-workstation.jpg",
          config: cfg,
          cachedTotal: pricing.total,
          compatibilityStatus: hasErr ? "conflicts" : hasWarn ? "warnings" : "verified",
        };
        set({ savedConfigurations: [entry, ...state.savedConfigurations] });
        state.showToast(`Saved "${entry.name}"`, "success");
        return entry;
      },

      deleteSavedConfiguration: (id) =>
        set((s) => ({
          savedConfigurations: s.savedConfigurations.filter((c) => c.id !== id),
        })),

      duplicateSavedConfiguration: (id) => {
        const state = get();
        const source = state.savedConfigurations.find((c) => c.id === id);
        if (!source) return;
        const copy: SavedConfiguration = {
          ...source,
          id: `saved-${Date.now().toString(36)}`,
          name: `${source.name} (Copy)`,
          updatedAt: new Date().toISOString(),
          config: cloneConfig(source.config),
        };
        set({ savedConfigurations: [copy, ...state.savedConfigurations] });
        state.showToast(`Duplicated "${source.name}"`, "success");
      },

      addCurrentSetupToCart: () => {
        const state = get();
        const pricing = calculateWorkspacePricing(state.workspace);
        const deskMeta = getDeskFootprint(state.workspace);
        const bundleItem: CartItem = {
          id: `bundle-${Date.now().toString(36)}`,
          type: "workspace-bundle",
          title: state.workspace.name,
          subtitle: `${pricing.itemCount} configured hardware items · ${deskMeta.widthCm}×${deskMeta.depthCm}cm`,
          image: "/images/hero-workstation.jpg",
          unitPrice: pricing.netSubtotal,
          quantity: 1,
          workspaceConfig: cloneConfig(state.workspace),
          itemSummary: [
            ...pricing.lineItems.map((l) => `${l.name} (${l.materialName})`),
            ...pricing.pcComponentItems.map((p) => p.name),
          ],
        };
        set({ cart: [...state.cart, bundleItem] });
        state.showToast(`Added "${state.workspace.name}" setup to cart`, "success");
      },

      addProductToCart: (productId, variantId, materialId) => {
        const state = get();
        const product = getProductById(productId);
        if (!product) return;
        const variant =
          product.variants.find((v) => v.id === variantId) ?? product.variants[0];
        const material =
          product.materials.find((m) => m.id === materialId) ?? product.materials[0];
        const unitPrice =
          product.price + (variant?.priceDelta ?? 0) + (material?.priceDelta ?? 0);

        const existing = state.cart.find(
          (c) =>
            c.type === "product" &&
            c.productId === productId &&
            c.variantId === variant?.id &&
            c.materialId === material?.id
        );

        if (existing) {
          set({
            cart: state.cart.map((c) =>
              c.id === existing.id ? { ...c, quantity: c.quantity + 1 } : c
            ),
          });
        } else {
          const catMeta = PRODUCT_CATEGORIES.find((c) => c.id === product.category);
          const item: CartItem = {
            id: `prod-${productId}-${Date.now().toString(36)}`,
            type: "product",
            title: product.name,
            subtitle: `${variant?.name ?? "Standard"} · ${material?.name ?? "Standard"}`,
            image: product.image || catMeta?.image || "/images/hardware-macro.jpg",
            unitPrice,
            quantity: 1,
            productId: product.id,
            variantId: variant?.id,
            materialId: material?.id,
          };
          set({ cart: [...state.cart, item] });
        }
        state.showToast(`${product.name} added to cart`, "success");
      },

      updateCartQuantity: (cartItemId, delta) =>
        set((s) => ({
          cart: s.cart
            .map((item) =>
              item.id === cartItemId
                ? { ...item, quantity: Math.max(0, item.quantity + delta) }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),

      removeFromCart: (cartItemId) =>
        set((s) => ({
          cart: s.cart.filter((item) => item.id !== cartItemId),
        })),

      clearCart: () => set({ cart: [] }),

      placeDemoOrder: (payload) => {
        const state = get();
        const order: DemoOrder = {
          orderNumber: `NX-2026-${Math.floor(1000 + Math.random() * 8999)}`,
          placedAt: new Date().toISOString(),
          status: "Confirmed (Demo)",
          items: JSON.parse(JSON.stringify(state.cart)),
          shippingMethod: payload.shippingMethod,
          customerName: payload.customerName,
          shippingAddress: payload.shippingAddress,
          subtotal: payload.subtotal,
          discount: payload.discount,
          shipping: payload.shipping,
          tax: payload.tax,
          total: payload.total,
        };
        set({
          orders: [order, ...state.orders],
          cart: [],
        });
        return order;
      },

      updateProfile: (patch) =>
        set((s) => ({
          customerProfile: { ...s.customerProfile, ...patch },
        })),
    }),
    {
      name: "nexus-workspace-storage-v1",
      partialize: (state) => ({
        workspace: state.workspace,
        savedConfigurations: state.savedConfigurations,
        cart: state.cart,
        orders: state.orders,
        customerProfile: state.customerProfile,
        snapToGrid: state.snapToGrid,
      }),
    }
  )
);
