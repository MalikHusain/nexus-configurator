"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { ThreeEvent } from "@react-three/fiber";
import { LightingZoneConfig, MaterialOption, PlacedItem, Product } from "@/types/nexus";

// Shared procedural wood grain texture cached once
let cachedWoodTexture: THREE.CanvasTexture | null = null;
function getWoodGrainTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  if (cachedWoodTexture) return cachedWoodTexture;
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#d8d0c8";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = 200 + Math.sin(y * 0.14) * 18 + (Math.random() - 0.5) * 14;
    ctx.fillStyle = `rgb(${shade}, ${shade * 0.96}, ${shade * 0.91})`;
    ctx.fillRect(0, y, 256, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  cachedWoodTexture = tex;
  return tex;
}

interface GLBProductMeshProps {
  item: PlacedItem;
  product: Product;
  material: MaterialOption;
  deskTopY: number;
  isSelected: boolean;
  hasIssue: boolean;
  lightingZones: LightingZoneConfig;
  onSelect: (instanceId: string) => void;
  onDragStart: (item: PlacedItem, product: Product, e: ThreeEvent<PointerEvent>) => void;
}

export function GLBProductMesh({
  item,
  product,
  material,
  deskTopY,
  isSelected,
  hasIssue,
  lightingZones,
  onSelect,
  onDragStart,
}: GLBProductMeshProps) {
  const gltf = useGLTF(product.modelPath);
  const groupRef = useRef<THREE.Group>(null);

  // Clone scene per instance so material overrides never bleed across instances
  const clonedScene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  // Apply dynamic PBR material swatches & live RGB lighting zone emissives
  useEffect(() => {
    const woodTex = material.woodGrain ? getWoodGrainTexture() : null;

    clonedScene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = true;
      obj.receiveShadow = true;

      if (!obj.material) return;
      // Clone material on first pass or update existing cloned material
      if (!obj.userData.clonedMat) {
        obj.material = (obj.material as THREE.Material).clone();
        obj.userData.clonedMat = true;
      }

      const mat = obj.material as THREE.MeshStandardMaterial;
      const nodeName = obj.name || "";

      if (nodeName === "surface_primary") {
        mat.color.set(material.hex);
        mat.roughness = material.roughness;
        mat.metalness = material.metalness;
        mat.map = woodTex;
        mat.needsUpdate = true;
      } else if (nodeName === "rgb_pc") {
        const z = lightingZones.pcInternal;
        mat.color.set(z.enabled ? z.color : "#1c1e22");
        mat.emissive.set(z.enabled ? z.color : "#000000");
        mat.emissiveIntensity = z.enabled ? z.intensity * 2.1 : 0;
      } else if (nodeName === "rgb_bias") {
        const z = lightingZones.monitorBias;
        mat.color.set(z.enabled ? z.color : "#1c1e22");
        mat.emissive.set(z.enabled ? z.color : "#000000");
        mat.emissiveIntensity = z.enabled ? z.intensity * 2.0 : 0;
      } else if (nodeName === "rgb_underglow") {
        const z = lightingZones.deskUnderglow;
        mat.color.set(z.enabled ? z.color : "#1c1e22");
        mat.emissive.set(z.enabled ? z.color : "#000000");
        mat.emissiveIntensity = z.enabled ? z.intensity * 2.2 : 0;
      } else if (nodeName === "rgb_wall") {
        const z = lightingZones.wallPanels;
        mat.color.set(z.enabled ? z.color : "#1c1e22");
        mat.emissive.set(z.enabled ? z.color : "#000000");
        mat.emissiveIntensity = z.enabled ? z.intensity * 1.8 : 0;
      } else if (nodeName === "screen_emissive") {
        mat.emissive.set(isSelected ? "#263854" : "#182334");
        mat.emissiveIntensity = isSelected ? 0.95 : 0.7;
      }
    });
  }, [clonedScene, material, lightingZones, isSelected]);

  // Compute world Y based on placement surface & sit/stand desk height
  let worldY = 0;
  let scaleVec: [number, number, number] = [1, 1, 1];

  if (product.role === "desk") {
    // Desk height scales relative to 74cm baseline
    worldY = 0;
    const heightScale = deskTopY / 0.74;
    const variant = product.variants.find((v) => v.id === item.variantId);
    const baseW = product.dimensionsCm.width;
    const baseD = product.dimensionsCm.depth;
    const targetW = variant?.dimensionsOverrideCm?.width ?? baseW;
    const targetD = variant?.dimensionsOverrideCm?.depth ?? baseD;
    scaleVec = [targetW / baseW, heightScale, targetD / baseD];
  } else if (product.placementSurface === "desk") {
    // Sit right on top of the desk (plus desk-mat offset for keyboard/mouse)
    const matLift = product.compatibility.mountsOnDeskMatLayer ? 0.004 : 0;
    worldY = deskTopY + matLift;
    if (product.role === "desk-mat") {
      const variant = product.variants.find((v) => v.id === item.variantId);
      const targetW = variant?.dimensionsOverrideCm?.width ?? product.dimensionsCm.width;
      const targetD = variant?.dimensionsOverrideCm?.depth ?? product.dimensionsCm.depth;
      scaleVec = [
        targetW / product.dimensionsCm.width,
        1,
        targetD / product.dimensionsCm.depth,
      ];
    }
  } else if (product.placementSurface === "under-desk") {
    worldY = deskTopY - 0.014;
  } else if (product.placementSurface === "wall") {
    worldY = deskTopY + 0.54;
  } else {
    worldY = 0;
  }

  // Vertical monitor rotation support
  let extraZRot = 0;
  if (product.role === "monitor" && item.variantId === "vertical") {
    extraZRot = Math.PI / 2;
  }

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!isSelected) {
      onSelect(item.instanceId);
    } else if (product.role !== "desk" && product.placementSurface !== "wall") {
      onDragStart(item, product, e);
    }
  };

  // Selection footprint indicator ring dimensions
  const indicatorW = Math.max(0.18, product.dimensionsCm.width / 100 + 0.06);
  const indicatorD = Math.max(0.18, product.dimensionsCm.depth / 100 + 0.06);

  return (
    <group
      ref={groupRef}
      position={[item.position[0], worldY, item.position[2]]}
      rotation={[0, item.rotationY, extraZRot]}
      scale={scaleVec}
      onPointerDown={handlePointerDown}
    >
      <primitive object={clonedScene} />

      {/* Precision CAD Selection / Issue Indicator */}
      {(isSelected || hasIssue) && product.role !== "desk" && (
        <mesh
          position={[0, 0.004, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry
            args={[
              Math.max(indicatorW, indicatorD) * 0.48,
              Math.max(indicatorW, indicatorD) * 0.51,
              32,
            ]}
          />
          <meshBasicMaterial
            color={hasIssue ? "#EF4444" : "#FF5A1F"}
            transparent
            opacity={0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}
