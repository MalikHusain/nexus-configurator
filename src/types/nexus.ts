export type ProductCategoryId =
  | "desks"
  | "chairs"
  | "monitors"
  | "pcs"
  | "peripherals"
  | "audio"
  | "speakers-mics"
  | "lighting"
  | "cable-storage";

export type ProductRole =
  | "desk"
  | "chair"
  | "monitor"
  | "monitor-arm"
  | "pc-case"
  | "pc-motherboard"
  | "pc-gpu"
  | "pc-cooler"
  | "pc-psu"
  | "keyboard"
  | "mouse"
  | "desk-mat"
  | "headphones"
  | "dac"
  | "speakers"
  | "microphone"
  | "lighting-bar"
  | "lighting-strip"
  | "lighting-wall"
  | "cable-management";

export type PlacementSurface = "floor" | "desk" | "under-desk" | "wall" | "internal";

export type MotherboardFormFactor = "Mini-ITX" | "mATX" | "ATX" | "E-ATX";

export type VesaStandard = "75x75" | "100x100" | "200x100";

export interface MaterialOption {
  id: string;
  name: string;
  hex: string;
  roughness: number;
  metalness: number;
  woodGrain?: boolean;
  priceDelta: number;
}

export interface ProductVariant {
  id: string;
  name: string;
  skuSuffix: string;
  priceDelta: number;
  dimensionsOverrideCm?: { width: number; depth: number; height: number };
  specHighlight?: string;
}

export interface CompatibilitySpecs {
  // Desk specs
  maxLoadKg?: number;
  heightRangeCm?: [number, number];
  // Monitor specs
  screenInches?: number;
  vesaMount?: VesaStandard;
  // Monitor arm specs
  maxArmLoadKg?: number;
  supportedVesa?: VesaStandard[];
  maxScreenInches?: number;
  armSlots?: number;
  // PC Case specs
  supportedFormFactors?: MotherboardFormFactor[];
  maxGpuLengthMm?: number;
  maxRadiatorMm?: number;
  // PC Component specs
  formFactor?: MotherboardFormFactor;
  gpuLengthMm?: number;
  radiatorMm?: number;
  tdpWatts?: number;
  psuWattage?: number;
  // Dependency flags
  requiresMonitor?: boolean;
  requiresDeskMinWidthCm?: number;
  mountsOnDeskMatLayer?: boolean;
  ignoresDeskCollision?: boolean;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  tagline: string;
  category: ProductCategoryId;
  role: ProductRole;
  price: number;
  image: string;
  modelPath: string;
  availability: "in-stock" | "low-stock" | "pre-order";
  featured?: boolean;
  rating: number;
  reviewCount: number;
  description: string;
  dimensionsCm: { width: number; depth: number; height: number };
  weightKg: number;
  placementSurface: PlacementSurface;
  defaultPosition: [number, number, number]; // [x, y_offset, z] in meters
  defaultRotationY: number;
  specs: Record<string, string>;
  variants: ProductVariant[];
  materials: MaterialOption[];
  compatibility: CompatibilitySpecs;
  compatibilityNotes: string[];
  relatedIds: string[];
}

export interface PlacedItem {
  instanceId: string;
  productId: string;
  variantId: string;
  materialId: string;
  position: [number, number, number]; // [x, y, z] in meters
  rotationY: number; // radians
  attachedToInstanceId?: string;
}

export interface PCBuildSpec {
  caseInstanceId?: string;
  motherboardId: string;
  gpuId: string;
  coolerId: string;
  psuId: string;
}

export interface LightingZoneConfig {
  deskUnderglow: { enabled: boolean; color: string; intensity: number };
  monitorBias: { enabled: boolean; color: string; intensity: number };
  pcInternal: { enabled: boolean; color: string; intensity: number };
  wallPanels: { enabled: boolean; color: string; intensity: number };
}

export interface LightingEnvironmentConfig {
  mode: "day" | "night" | "studio";
  ambientIntensity: number;
  presetId: string;
  zones: LightingZoneConfig;
}

export interface AudioExperienceConfig {
  showSpatialVisualizer: boolean;
  listeningMode: "nearfield-stereo" | "headphone-reference" | "surround-sim";
  headTrackingPreview: boolean;
}

export interface WorkspaceConfig {
  id: string;
  name: string;
  deskHeightCm: number;
  roomBackdrop: "graphite-studio" | "acoustic-slat" | "concrete-loft";
  items: PlacedItem[];
  pcBuild: PCBuildSpec;
  lighting: LightingEnvironmentConfig;
  audio: AudioExperienceConfig;
  promoCode: string;
}

export type IssueSeverity = "error" | "warning" | "info";

export interface CompatibilityIssue {
  id: string;
  severity: IssueSeverity;
  category: "desk-space" | "monitor-arm" | "pc-hardware" | "placement" | "power";
  title: string;
  message: string;
  affectedInstanceIds: string[];
  suggestedFix?: {
    label: string;
    actionType: "swap-product" | "remove-item" | "upgrade-desk" | "swap-pc-part";
    targetProductId?: string;
    targetInstanceId?: string;
  };
}

export interface PricingLineItem {
  instanceId: string;
  productId: string;
  name: string;
  category: ProductCategoryId;
  variantName: string;
  materialName: string;
  basePrice: number;
  variantDelta: number;
  materialDelta: number;
  unitTotal: number;
  quantity: number;
}

export interface PricingDiscount {
  id: string;
  label: string;
  amount: number;
  description: string;
}

export interface PricingBreakdown {
  lineItems: PricingLineItem[];
  pcComponentItems: PricingLineItem[];
  baseSubtotal: number;
  upgradeAndMaterialTotal: number;
  grossSubtotal: number;
  discounts: PricingDiscount[];
  discountTotal: number;
  netSubtotal: number;
  shippingEstimate: number;
  shippingLabel: string;
  taxEstimate: number;
  total: number;
  itemCount: number;
}

export interface SavedConfiguration {
  id: string;
  name: string;
  description: string;
  updatedAt: string;
  thumbnail: string;
  config: WorkspaceConfig;
  cachedTotal: number;
  compatibilityStatus: "verified" | "warnings" | "conflicts";
}

export interface CartItem {
  id: string;
  type: "product" | "workspace-bundle";
  title: string;
  subtitle: string;
  image: string;
  unitPrice: number;
  quantity: number;
  productId?: string;
  variantId?: string;
  materialId?: string;
  workspaceConfig?: WorkspaceConfig;
  itemSummary?: string[];
}

export interface DemoOrder {
  orderNumber: string;
  placedAt: string;
  status: "Confirmed (Demo)" | "In Assembly (Demo)" | "Shipped (Demo)";
  items: CartItem[];
  shippingMethod: "standard" | "white-glove";
  customerName: string;
  shippingAddress: string;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

export interface CuratedPreset {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  persona: string;
  styleTag: string;
  image: string;
  description: string;
  highlights: string[];
  config: WorkspaceConfig;
}
