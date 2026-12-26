import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

// Minimal FileReader polyfill for Three.js GLTFExporter binary output in Node 20
if (typeof globalThis.FileReader === "undefined") {
  globalThis.FileReader = class NodeFileReader {
    result = null;
    onload = null;
    onloadend = null;
    onerror = null;
    readAsArrayBuffer(blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          this.result = buf;
          if (this.onload) this.onload({ target: this });
          if (this.onloadend) this.onloadend({ target: this });
        })
        .catch((err) => {
          if (this.onerror) this.onerror(err);
        });
    }
    readAsDataURL(blob) {
      blob
        .arrayBuffer()
        .then((buf) => {
          const base64 = Buffer.from(buf).toString("base64");
          this.result = `data:${blob.type || "application/octet-stream"};base64,${base64}`;
          if (this.onload) this.onload({ target: this });
          if (this.onloadend) this.onloadend({ target: this });
        })
        .catch((err) => {
          if (this.onerror) this.onerror(err);
        });
    }
  };
}

const OUT_DIR = path.resolve(process.cwd(), "public", "models");
fs.mkdirSync(OUT_DIR, { recursive: true });

const exporter = new GLTFExporter();

function exportGroup(filename, group) {
  return new Promise((resolve, reject) => {
    exporter.parse(
      group,
      (result) => {
        const buffer = Buffer.from(result);
        const outPath = path.join(OUT_DIR, filename);
        fs.writeFileSync(outPath, buffer);
        console.log(`Generated ${filename} (${(buffer.length / 1024).toFixed(1)} KB)`);
        resolve(outPath);
      },
      (err) => reject(err),
      { binary: true }
    );
  });
}

function makeMat(name, color, roughness = 0.5, metalness = 0.2, extra = {}) {
  return new THREE.MeshStandardMaterial({
    name,
    color,
    roughness,
    metalness,
    ...extra,
  });
}

function box(w, h, d, mat, pos = [0, 0, 0], rot = [0, 0, 0], name = "mesh") {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.name = name;
  m.position.set(...pos);
  m.rotation.set(...rot);
  return m;
}

function cyl(rt, rb, h, seg, mat, pos = [0, 0, 0], rot = [0, 0, 0], name = "mesh") {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.name = name;
  m.position.set(...pos);
  m.rotation.set(...rot);
  return m;
}

// 1. DESK BUILDERS
function buildDesk(widthM, depthM, heavy = false) {
  const g = new THREE.Group();
  const topMat = makeMat("surface_primary", 0x5c3d28, 0.6, 0.05);
  const frameMat = makeMat("frame_metal", 0x1a1c20, 0.42, 0.68);
  const accentMat = makeMat("accent_detail", 0xff5a1f, 0.35, 0.3);

  // Desktop slab (y=0 is top surface in desk local space! Wait: desk floor is y=0, top is y=0.74)
  // Using y=0 as floor so desk top sits at y=0.74
  const topY = 0.726;
  g.add(box(widthM, 0.028, depthM, topMat, [0, topY, 0], [0, 0, 0], "surface_primary"));
  // Chamfered under-frame beam
  g.add(box(widthM - 0.16, 0.032, depthM - 0.22, frameMat, [0, topY - 0.03, 0], [0, 0, 0], "frame_metal"));

  // Legs (two T-columns)
  const legX = widthM / 2 - 0.14;
  for (const side of [-1, 1]) {
    // Upper telescoping column
    g.add(box(0.065, 0.38, 0.085, frameMat, [side * legX, 0.52, 0], [0, 0, 0], "frame_metal"));
    // Lower column
    g.add(box(0.075, 0.36, 0.095, frameMat, [side * legX, 0.2, 0], [0, 0, 0], "frame_metal"));
    // Foot skid
    g.add(box(0.08, 0.026, depthM - 0.1, frameMat, [side * legX, 0.013, 0], [0, 0, 0], "frame_metal"));
    if (heavy) {
      g.add(box(0.04, 0.64, 0.04, frameMat, [side * (legX - 0.06), 0.35, -depthM / 2 + 0.14], [0, 0, 0], "frame_metal"));
    }
  }
  // Control paddle on front right
  g.add(box(0.09, 0.018, 0.045, frameMat, [widthM / 2 - 0.22, topY - 0.022, depthM / 2 - 0.015], [0, 0, 0], "frame_metal"));
  g.add(box(0.012, 0.005, 0.008, accentMat, [widthM / 2 - 0.2, topY - 0.02, depthM / 2 + 0.008], [0, 0, 0], "accent_detail"));
  return g;
}

// 2. CHAIRS
function buildChair(sport = false) {
  const g = new THREE.Group();
  const bodyMat = makeMat("surface_primary", 0x272a30, 0.8, 0.05);
  const frameMat = makeMat("frame_metal", 0x1c1e22, 0.3, 0.78);
  const accentMat = makeMat("accent_detail", 0xff5a1f, 0.35, 0.3);

  // 5-star base & casters
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const arm = box(0.042, 0.028, 0.31, frameMat, [Math.sin(angle) * 0.15, 0.065, Math.cos(angle) * 0.15], [0, angle, 0], "frame_metal");
    g.add(arm);
    g.add(cyl(0.028, 0.028, 0.032, 12, frameMat, [Math.sin(angle) * 0.29, 0.028, Math.cos(angle) * 0.29], [0, 0, Math.PI / 2], "frame_metal"));
  }
  // Gas lift cylinder
  g.add(cyl(0.026, 0.03, 0.36, 16, frameMat, [0, 0.25, 0], [0, 0, 0], "frame_metal"));
  // Seat cushion
  g.add(box(0.5, 0.075, 0.48, bodyMat, [0, 0.46, 0.02], [0.02, 0, 0], "surface_primary"));
  // Armrests
  for (const s of [-1, 1]) {
    g.add(box(0.035, 0.24, 0.045, frameMat, [s * 0.28, 0.56, 0], [0, 0, 0], "frame_metal"));
    g.add(box(0.08, 0.028, 0.24, bodyMat, [s * 0.28, 0.68, 0.02], [0, 0, 0], "surface_primary"));
  }
  // Spine & Backrest
  g.add(box(0.11, 0.52, 0.045, frameMat, [0, 0.72, -0.23], [-0.1, 0, 0], "frame_metal"));
  const backW = sport ? 0.46 : 0.44;
  const backH = sport ? 0.68 : 0.54;
  g.add(box(backW, backH, 0.05, bodyMat, [0, 0.8 + (sport ? 0.05 : 0), -0.21], [-0.1, 0, 0], "surface_primary"));
  // Lumbar / headrest detail
  g.add(box(0.28, 0.09, 0.04, frameMat, [0, 0.66, -0.18], [-0.08, 0, 0], "frame_metal"));
  g.add(box(0.26, 0.12, 0.045, bodyMat, [0, sport ? 1.15 : 1.12, -0.24], [-0.05, 0, 0], "surface_primary"));
  g.add(box(0.08, 0.012, 0.015, accentMat, [0, 0.96, -0.245], [0, 0, 0], "accent_detail"));
  return g;
}

// 3. MONITORS (curved or flat, local y=0 is desk surface)
function buildMonitor(widthM, heightM, curved = false) {
  const g = new THREE.Group();
  const chassisMat = makeMat("surface_primary", 0x1a1c20, 0.42, 0.65);
  const standMat = makeMat("frame_metal", 0x22252a, 0.35, 0.78);
  const screenMat = makeMat("screen_emissive", 0x10151c, 0.12, 0.08, {
    emissive: new THREE.Color(0x1b2638),
    emissiveIntensity: 0.7,
  });

  // Minimal aluminum base foot (for standalone / subtle reference)
  g.add(box(0.26, 0.012, 0.18, standMat, [0, 0.006, -0.05], [0, 0, 0], "frame_metal"));
  g.add(box(0.045, 0.24, 0.032, standMat, [0, 0.13, -0.09], [0.06, 0, 0], "frame_metal"));

  const centerY = 0.34;
  if (!curved) {
    g.add(box(widthM, heightM, 0.022, chassisMat, [0, centerY, -0.01], [0, 0, 0], "surface_primary"));
    g.add(box(widthM - 0.018, heightM - 0.02, 0.006, screenMat, [0, centerY, 0.002], [0, 0, 0], "screen_emissive"));
  } else {
    // 5-segment gentle arc for realistic curved ultrawide
    const segs = 5;
    const segW = widthM / segs;
    const curveDepth = widthM > 1.0 ? 0.11 : 0.055;
    for (let i = 0; i < segs; i++) {
      const t = (i - (segs - 1) / 2) / ((segs - 1) / 2); // -1..1
      const x = t * (widthM * 0.41);
      const z = t * t * curveDepth - 0.01;
      const rotY = -t * (widthM > 1.0 ? 0.26 : 0.16);
      g.add(box(segW + 0.006, heightM, 0.022, chassisMat, [x, centerY, z], [0, rotY, 0], "surface_primary"));
      g.add(box(segW - 0.002, heightM - 0.018, 0.006, screenMat, [x, centerY, z + 0.01], [0, rotY, 0], "screen_emissive"));
    }
  }
  return g;
}

// 4. MONITOR ARMS
function buildMonitorArm(dual = false, heavy = false) {
  const g = new THREE.Group();
  const armMat = makeMat("surface_primary", 0x1e2024, 0.34, 0.78);
  const accentMat = makeMat("accent_detail", 0xff5a1f, 0.35, 0.3);
  const thickness = heavy ? 0.048 : 0.036;

  // Desk clamp
  g.add(box(0.09, 0.025, 0.09, armMat, [0, 0.0125, 0], [0, 0, 0], "surface_primary"));
  // Vertical post
  g.add(cyl(thickness * 0.6, thickness * 0.6, 0.32, 16, armMat, [0, 0.17, 0], [0, 0, 0], "surface_primary"));
  g.add(cyl(thickness * 0.65, thickness * 0.65, 0.012, 16, accentMat, [0, 0.08, 0], [0, 0, 0], "accent_detail"));

  if (!dual) {
    g.add(box(thickness, thickness, 0.24, armMat, [0, 0.31, 0.09], [-0.15, 0, 0], "surface_primary"));
    g.add(box(0.11, 0.11, 0.018, armMat, [0, 0.34, 0.18], [0, 0, 0], "surface_primary"));
  } else {
    g.add(box(thickness, thickness, 0.22, armMat, [-0.14, 0.31, 0.09], [-0.1, 0.4, 0], "surface_primary"));
    g.add(box(thickness, thickness, 0.22, armMat, [0.14, 0.31, 0.09], [-0.1, -0.4, 0], "surface_primary"));
    g.add(box(0.1, 0.1, 0.018, armMat, [-0.24, 0.34, 0.16], [0, 0.28, 0], "surface_primary"));
    g.add(box(0.1, 0.1, 0.018, armMat, [0.22, 0.34, 0.16], [0, 0, 0], "surface_primary"));
  }
  return g;
}

// 5. PC CASES
function buildPCCase(w, h, d) {
  const g = new THREE.Group();
  const shellMat = makeMat("surface_primary", 0xb8bdc4, 0.3, 0.85);
  const darkMat = makeMat("frame_metal", 0x16181c, 0.5, 0.4);
  const glassMat = makeMat("glass_panel", 0x1c222b, 0.1, 0.15, {
    transparent: true,
    opacity: 0.42,
  });
  const rgbMat = makeMat("rgb_pc", 0xff5a1f, 0.2, 0.1, {
    emissive: new THREE.Color(0xff5a1f),
    emissiveIntensity: 1.5,
  });

  // Feet
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.add(cyl(0.016, 0.018, 0.018, 12, darkMat, [sx * (w / 2 - 0.03), 0.009, sz * (d / 2 - 0.04)], [0, 0, 0], "frame_metal"));
    }
  }
  // Core enclosure (leaving left side open behind glass)
  g.add(box(0.016, h - 0.018, d, shellMat, [w / 2 - 0.008, h / 2 + 0.009, 0], [0, 0, 0], "surface_primary"));
  g.add(box(w, 0.018, d, shellMat, [0, h - 0.009, 0], [0, 0, 0], "surface_primary"));
  g.add(box(w, 0.018, d, shellMat, [0, 0.024, 0], [0, 0, 0], "surface_primary"));
  g.add(box(w, h - 0.018, 0.018, shellMat, [0, h / 2 + 0.009, d / 2 - 0.009], [0, 0, 0], "surface_primary"));
  g.add(box(w, h - 0.018, 0.018, darkMat, [0, h / 2 + 0.009, -d / 2 + 0.009], [0, 0, 0], "frame_metal"));
  // Internal GPU & radiator silhouette
  g.add(box(w * 0.52, 0.048, d * 0.68, darkMat, [-0.01, h * 0.42, 0], [0, 0, 0], "frame_metal"));
  g.add(box(0.008, 0.008, d * 0.62, rgbMat, [-w * 0.25, h * 0.42, 0], [0, 0, 0], "rgb_pc"));
  g.add(box(0.008, h * 0.65, 0.008, rgbMat, [-w / 2 + 0.022, h * 0.5, d / 2 - 0.03], [0, 0, 0], "rgb_pc"));
  // Glass side panel
  g.add(box(0.006, h - 0.036, d - 0.03, glassMat, [-w / 2 + 0.004, h / 2 + 0.009, 0], [0, 0, 0], "glass_panel"));
  return g;
}

// 6. PERIPHERALS
function buildKeyboard(widthM, depthM) {
  const g = new THREE.Group();
  const baseMat = makeMat("surface_primary", 0x1e2024, 0.32, 0.8);
  const keyMat = makeMat("keycaps", 0x2b2f36, 0.72, 0.06);
  const escMat = makeMat("accent_detail", 0xff5a1f, 0.45, 0.1);
  g.add(box(widthM, 0.022, depthM, baseMat, [0, 0.011, 0], [0.06, 0, 0], "surface_primary"));
  g.add(box(widthM - 0.022, 0.011, depthM - 0.024, keyMat, [0, 0.025, 0], [0.06, 0, 0], "keycaps"));
  g.add(box(0.018, 0.013, 0.018, escMat, [-widthM / 2 + 0.024, 0.026, -depthM / 2 + 0.022], [0.06, 0, 0], "accent_detail"));
  // CNC rotary knob on 75%
  if (widthM > 0.3) {
    g.add(cyl(0.009, 0.009, 0.014, 16, baseMat, [widthM / 2 - 0.024, 0.028, -depthM / 2 + 0.022], [0.06, 0, 0], "surface_primary"));
  }
  return g;
}

function buildMouse() {
  const g = new THREE.Group();
  const shellMat = makeMat("surface_primary", 0x1f2226, 0.38, 0.55);
  const wheelMat = makeMat("accent_detail", 0xff5a1f, 0.4, 0.3);
  g.add(box(0.06, 0.028, 0.116, shellMat, [0, 0.016, 0], [0, 0, 0], "surface_primary"));
  g.add(box(0.052, 0.014, 0.075, shellMat, [0, 0.028, 0.012], [-0.08, 0, 0], "surface_primary"));
  g.add(cyl(0.008, 0.008, 0.006, 14, wheelMat, [0, 0.03, -0.028], [0, 0, Math.PI / 2], "accent_detail"));
  return g;
}

function buildDeskMat(w = 0.9, d = 0.4) {
  const g = new THREE.Group();
  const mat = makeMat("surface_primary", 0x26292e, 0.92, 0.02);
  g.add(box(w, 0.004, d, mat, [0, 0.002, 0], [0, 0, 0], "surface_primary"));
  return g;
}

// 7. AUDIO & SPEAKERS
function buildHeadphones() {
  const g = new THREE.Group();
  const standMat = makeMat("frame_metal", 0xb8bdc4, 0.28, 0.85);
  const cupMat = makeMat("surface_primary", 0x1c1e22, 0.45, 0.45);
  const padMat = makeMat("pads", 0x2c2f36, 0.88, 0.02);
  // Billet aluminum stand
  g.add(box(0.12, 0.012, 0.12, standMat, [0, 0.006, 0], [0, 0, 0], "frame_metal"));
  g.add(cyl(0.01, 0.012, 0.25, 14, standMat, [0, 0.13, -0.02], [0, 0, 0], "frame_metal"));
  g.add(box(0.05, 0.014, 0.06, standMat, [0, 0.255, 0], [0, 0, 0], "frame_metal"));
  // Earcups & headband
  g.add(cyl(0.048, 0.048, 0.036, 20, cupMat, [-0.072, 0.15, 0.01], [0, 0, Math.PI / 2], "surface_primary"));
  g.add(cyl(0.048, 0.048, 0.036, 20, cupMat, [0.072, 0.15, 0.01], [0, 0, Math.PI / 2], "surface_primary"));
  g.add(cyl(0.044, 0.044, 0.02, 20, padMat, [-0.054, 0.15, 0.01], [0, 0, Math.PI / 2], "pads"));
  g.add(cyl(0.044, 0.044, 0.02, 20, padMat, [0.054, 0.15, 0.01], [0, 0, Math.PI / 2], "pads"));
  g.add(box(0.15, 0.018, 0.032, cupMat, [0, 0.268, 0.01], [0, 0, 0], "surface_primary"));
  return g;
}

function buildDac() {
  const g = new THREE.Group();
  const bodyMat = makeMat("surface_primary", 0x1e2024, 0.35, 0.78);
  const accentMat = makeMat("accent_detail", 0xff5a1f, 0.3, 0.3);
  g.add(box(0.15, 0.038, 0.13, bodyMat, [0, 0.019, 0], [0, 0, 0], "surface_primary"));
  g.add(cyl(0.022, 0.022, 0.02, 24, bodyMat, [0.035, 0.046, 0.01], [0, 0, 0], "surface_primary"));
  g.add(cyl(0.004, 0.004, 0.022, 12, accentMat, [0.045, 0.047, 0.018], [0, 0, 0], "accent_detail"));
  return g;
}

function buildSpeakersPair() {
  const g = new THREE.Group();
  const cabMat = makeMat("surface_primary", 0x1c1e22, 0.5, 0.35);
  const driverMat = makeMat("frame_metal", 0x2f333a, 0.4, 0.5);
  const standMat = makeMat("frame_metal", 0x15171a, 0.4, 0.75);

  for (const side of [-1, 1]) {
    const x = side * 0.56;
    const angleY = -side * 0.24;
    const spk = new THREE.Group();
    spk.position.set(x, 0, 0);
    spk.rotation.y = angleY;
    // Iso-stand
    spk.add(box(0.13, 0.03, 0.16, standMat, [0, 0.015, 0], [0, 0, 0], "frame_metal"));
    // Cabinet tilted back 10 deg
    spk.add(box(0.145, 0.22, 0.17, cabMat, [0, 0.14, 0], [-0.14, 0, 0], "surface_primary"));
    // Woofer & Tweeter
    spk.add(cyl(0.048, 0.048, 0.015, 20, driverMat, [0, 0.105, 0.084], [Math.PI / 2 - 0.14, 0, 0], "frame_metal"));
    spk.add(cyl(0.02, 0.02, 0.015, 16, driverMat, [0, 0.195, 0.072], [Math.PI / 2 - 0.14, 0, 0], "frame_metal"));
    g.add(spk);
  }
  return g;
}

function buildMicBoom() {
  const g = new THREE.Group();
  const armMat = makeMat("surface_primary", 0x1d1f24, 0.35, 0.75);
  const grillMat = makeMat("frame_metal", 0x353942, 0.5, 0.65);
  const accentMat = makeMat("accent_detail", 0xff5a1f, 0.35, 0.3);

  g.add(cyl(0.024, 0.028, 0.04, 16, armMat, [0, 0.02, 0], [0, 0, 0], "surface_primary"));
  g.add(box(0.025, 0.025, 0.34, armMat, [0, 0.08, 0.15], [-0.2, 0, 0], "surface_primary"));
  g.add(box(0.022, 0.022, 0.28, armMat, [0.06, 0.22, 0.36], [-0.4, 0.3, 0], "surface_primary"));
  // Dynamic mic capsule
  g.add(cyl(0.026, 0.026, 0.14, 16, grillMat, [0.12, 0.31, 0.46], [Math.PI / 2 - 0.25, 0.3, 0], "frame_metal"));
  g.add(cyl(0.027, 0.027, 0.008, 16, accentMat, [0.12, 0.31, 0.46], [Math.PI / 2 - 0.25, 0.3, 0], "accent_detail"));
  return g;
}

// 8. LIGHTING & CABLE MANAGEMENT
function buildLightBar() {
  const g = new THREE.Group();
  const bodyMat = makeMat("surface_primary", 0x1b1d21, 0.35, 0.8);
  const ledMat = makeMat("rgb_bias", 0xffb07a, 0.2, 0.1, {
    emissive: new THREE.Color(0xffb07a),
    emissiveIntensity: 1.8,
  });
  // Sits at monitor top height (~0.53m above desk)
  g.add(box(0.52, 0.022, 0.028, bodyMat, [0, 0.54, 0.02], [0, 0, 0], "surface_primary"));
  g.add(box(0.08, 0.036, 0.05, bodyMat, [0, 0.535, -0.015], [0, 0, 0], "surface_primary"));
  g.add(box(0.48, 0.008, 0.01, ledMat, [0, 0.528, 0.02], [0, 0, 0], "rgb_bias"));
  g.add(box(0.44, 0.01, 0.006, ledMat, [0, 0.54, -0.005], [0, 0, 0], "rgb_bias"));
  return g;
}

function buildLightStrip() {
  const g = new THREE.Group();
  const channelMat = makeMat("surface_primary", 0x1a1c20, 0.5, 0.5);
  const ledMat = makeMat("rgb_underglow", 0xff6a2b, 0.2, 0.1, {
    emissive: new THREE.Color(0xff6a2b),
    emissiveIntensity: 1.6,
  });
  g.add(box(1.36, 0.014, 0.018, channelMat, [0, -0.018, 0], [0, 0, 0], "surface_primary"));
  g.add(box(1.34, 0.01, 0.012, ledMat, [0, -0.02, -0.008], [0, 0, 0], "rgb_underglow"));
  return g;
}

function buildWallLights() {
  const g = new THREE.Group();
  const woodMat = makeMat("surface_primary", 0x5c3d28, 0.6, 0.05);
  const ledMat = makeMat("rgb_wall", 0xe88d5a, 0.2, 0.1, {
    emissive: new THREE.Color(0xe88d5a),
    emissiveIntensity: 1.4,
  });
  for (const x of [-0.36, 0, 0.36]) {
    g.add(box(0.032, 0.58, 0.024, woodMat, [x, 0, 0.01], [0, 0, 0], "surface_primary"));
    g.add(box(0.022, 0.56, 0.012, ledMat, [x, 0, -0.004], [0, 0, 0], "rgb_wall"));
  }
  return g;
}

function buildCableTray() {
  const g = new THREE.Group();
  const steelMat = makeMat("surface_primary", 0x1a1c20, 0.55, 0.72);
  g.add(box(1.0, 0.012, 0.14, steelMat, [0, -0.1, 0], [0, 0, 0], "surface_primary"));
  g.add(box(1.0, 0.08, 0.012, steelMat, [0, -0.06, -0.065], [0, 0, 0], "surface_primary"));
  g.add(box(1.0, 0.055, 0.012, steelMat, [0, -0.072, 0.065], [0, 0, 0], "surface_primary"));
  return g;
}

async function main() {
  const jobs = [
    ["desk-monolith.glb", buildDesk(1.6, 0.8, false)],
    ["desk-compact.glb", buildDesk(1.2, 0.7, false)],
    ["desk-studio.glb", buildDesk(2.0, 0.9, true)],
    ["chair-aero.glb", buildChair(false)],
    ["chair-monaco.glb", buildChair(true)],
    ["monitor-34.glb", buildMonitor(0.81, 0.36, true)],
    ["monitor-27.glb", buildMonitor(0.61, 0.35, false)],
    ["monitor-49.glb", buildMonitor(1.19, 0.36, true)],
    ["arm-single.glb", buildMonitorArm(false, false)],
    ["arm-dual.glb", buildMonitorArm(true, false)],
    ["arm-titan.glb", buildMonitorArm(false, true)],
    ["pc-sff.glb", buildPCCase(0.17, 0.27, 0.34)],
    ["pc-mid.glb", buildPCCase(0.23, 0.46, 0.45)],
    ["pc-xl.glb", buildPCCase(0.26, 0.53, 0.51)],
    ["keyboard-75.glb", buildKeyboard(0.32, 0.135)],
    ["keyboard-60.glb", buildKeyboard(0.29, 0.11)],
    ["mouse-pulse.glb", buildMouse()],
    ["desk-mat.glb", buildDeskMat(0.9, 0.4)],
    ["headphones-planar.glb", buildHeadphones()],
    ["dock-dac.glb", buildDac()],
    ["speakers-m4.glb", buildSpeakersPair()],
    ["mic-vox.glb", buildMicBoom()],
    ["light-halo.glb", buildLightBar()],
    ["light-strip.glb", buildLightStrip()],
    ["light-wall.glb", buildWallLights()],
    ["cable-tray.glb", buildCableTray()],
  ];

  for (const [name, grp] of jobs) {
    await exportGroup(name, grp);
  }
  console.log(`Successfully exported ${jobs.length} GLB models to ${OUT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
