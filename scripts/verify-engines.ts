import assert from "node:assert/strict";
import { DEFAULT_WORKSPACE_CONFIG, CURATED_PRESETS } from "../src/data/presets";
import { validateWorkspaceCompatibility } from "../src/lib/engine/compatibility";
import { calculateWorkspacePricing } from "../src/lib/engine/pricing";
import { encodeWorkspaceConfig, decodeWorkspaceConfig } from "../src/lib/engine/serialization";

// 1. Default setup should have zero errors
const defaultIssues = validateWorkspaceCompatibility(DEFAULT_WORKSPACE_CONFIG);
assert.equal(
  defaultIssues.filter((i) => i.severity === "error").length,
  0,
  `Expected 0 errors on default config, got: ${JSON.stringify(defaultIssues)}`
);

// 2. Curated presets should have 0 errors
for (const preset of CURATED_PRESETS) {
  const issues = validateWorkspaceCompatibility(preset.config);
  const errs = issues.filter((i) => i.severity === "error");
  assert.equal(
    errs.length,
    0,
    `Preset ${preset.id} has unexpected errors: ${JSON.stringify(errs)}`
  );
}

// 3. Test 49" monitor (12.8kg) on PIVOT single arm (10kg max) -> must trigger arm-overload error
const overloadCfg = structuredClone(DEFAULT_WORKSPACE_CONFIG);
const monIdx = overloadCfg.items.findIndex((i) => i.productId === "monitor-vision-34");
overloadCfg.items[monIdx].productId = "monitor-vision-49";
const overloadIssues = validateWorkspaceCompatibility(overloadCfg);
assert.ok(
  overloadIssues.some((i) => i.id.startsWith("arm-overload-") && i.severity === "error"),
  "Expected monitor arm overload error for 49-inch monitor on 10kg arm"
);

// 4. Test ATX motherboard inside CUBE-SFF Mini-ITX case -> must trigger pc-mobo-mismatch
const moboMismatchCfg = structuredClone(DEFAULT_WORKSPACE_CONFIG);
moboMismatchCfg.pcBuild.motherboardId = "mb-atx-x870";
const moboIssues = validateWorkspaceCompatibility(moboMismatchCfg);
assert.ok(
  moboIssues.some((i) => i.id === "pc-mobo-mismatch" && i.severity === "error"),
  "Expected motherboard form factor mismatch error"
);

// 5. Test 358mm RTX 5090 inside CUBE-SFF (320mm max) -> must trigger pc-gpu-length
const gpuMismatchCfg = structuredClone(DEFAULT_WORKSPACE_CONFIG);
gpuMismatchCfg.pcBuild.gpuId = "gpu-5090-ref";
const gpuIssues = validateWorkspaceCompatibility(gpuMismatchCfg);
assert.ok(
  gpuIssues.some((i) => i.id === "pc-gpu-length" && i.severity === "error"),
  "Expected GPU length clearance error"
);

// 6. Test Pricing Engine + Bundle Discount + Promo Code
const pricedBase = calculateWorkspacePricing(DEFAULT_WORKSPACE_CONFIG);
assert.ok(pricedBase.discounts.some((d) => d.id === "bundle-complete-station"));
const promoCfg = structuredClone(DEFAULT_WORKSPACE_CONFIG);
promoCfg.promoCode = "NEXUS10";
const pricedPromo = calculateWorkspacePricing(promoCfg);
assert.ok(pricedPromo.total < pricedBase.total, "Promo code NEXUS10 should lower total");

// 7. Test URL Serialization roundtrip
const encoded = encodeWorkspaceConfig(DEFAULT_WORKSPACE_CONFIG);
const decoded = decodeWorkspaceConfig(encoded);
assert.ok(decoded !== null);
assert.equal(decoded.name, DEFAULT_WORKSPACE_CONFIG.name);
assert.equal(decoded.items.length, DEFAULT_WORKSPACE_CONFIG.items.length);

console.log("ALL ENGINE ASSERTIONS PASSED (7/7)");
