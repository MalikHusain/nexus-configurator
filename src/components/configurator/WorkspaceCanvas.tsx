"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { getProductById } from "@/data/catalog";
import { getDeskFootprint } from "@/lib/engine/compatibility";
import { useNexusStore } from "@/store/useNexusStore";
import { CompatibilityIssue, PlacedItem, Product } from "@/types/nexus";
import { GLBProductMesh } from "./GLBProductMesh";
import { WorkspaceRoom } from "./WorkspaceRoom";
import { CameraRig } from "./CameraRig";
import { Blueprint2DFallback } from "./Blueprint2DFallback";

function SceneLoader() {
  return (
    <Html center>
      <div className="px-4 py-2 bg-nexus-surface border border-nexus-border rounded-sm font-mono text-xs text-nexus-text whitespace-nowrap">
        Loading 3D studio models...
      </div>
    </Html>
  );
}

interface WorkspaceCanvasProps {
  issues: CompatibilityIssue[];
}

export function WorkspaceCanvas({ issues }: WorkspaceCanvasProps) {
  const workspace = useNexusStore((s) => s.workspace);
  const selectedInstanceId = useNexusStore((s) => s.selectedInstanceId);
  const activeCameraPreset = useNexusStore((s) => s.activeCameraPreset);
  const cameraTick = useNexusStore((s) => s.cameraTick);
  const viewMode = useNexusStore((s) => s.viewMode);
  const snapToGrid = useNexusStore((s) => s.snapToGrid);
  const selectItem = useNexusStore((s) => s.selectItem);
  const updateItemTransform = useNexusStore((s) => s.updateItemTransform);

  const [webglSupported, setWebglSupported] = useState(true);
  const [dragging, setDragging] = useState<{
    instanceId: string;
    surface: Product["placementSurface"];
    offsetX: number;
    offsetZ: number;
  } | null>(null);

  const dragPlaneRef = useRef<THREE.Plane>(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
  const deskTopY = workspace.deskHeightCm / 100;
  const deskMeta = getDeskFootprint(workspace);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }
  }, []);

  const issueInstanceSet = useMemo(() => {
    const set = new Set<string>();
    issues.forEach((i) => {
      if (i.severity === "error" || i.severity === "warning") {
        i.affectedInstanceIds.forEach((id) => set.add(id));
      }
    });
    return set;
  }, [issues]);

  const hasSpeakers = workspace.items.some(
    (it) => getProductById(it.productId)?.role === "speakers"
  );
  const hasHeadphones = workspace.items.some(
    (it) => getProductById(it.productId)?.role === "headphones"
  );

  const handleDragStart = useCallback(
    (item: PlacedItem, product: Product, e: ThreeEvent<PointerEvent>) => {
      const planeY = product.placementSurface === "desk" ? deskTopY : 0;
      dragPlaneRef.current.set(new THREE.Vector3(0, 1, 0), -planeY);
      const hit = new THREE.Vector3();
      e.ray.intersectPlane(dragPlaneRef.current, hit);
      setDragging({
        instanceId: item.instanceId,
        surface: product.placementSurface,
        offsetX: item.position[0] - hit.x,
        offsetZ: item.position[2] - hit.z,
      });
    },
    [deskTopY]
  );

  const handlePlanePointerMove = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (!dragging) return;
      const hit = new THREE.Vector3();
      if (!e.ray.intersectPlane(dragPlaneRef.current, hit)) return;
      let nextX = hit.x + dragging.offsetX;
      let nextZ = hit.z + dragging.offsetZ;

      if (snapToGrid) {
        nextX = Math.round(nextX * 50) / 50; // 2cm grid
        nextZ = Math.round(nextZ * 50) / 50;
      }

      if (dragging.surface === "desk") {
        const limitX = deskMeta.widthCm / 200 + 0.12;
        const limitZ = deskMeta.depthCm / 200 + 0.08;
        nextX = Math.max(-limitX, Math.min(limitX, nextX));
        nextZ = Math.max(-limitZ, Math.min(limitZ, nextZ));
      } else {
        nextX = Math.max(-1.6, Math.min(1.6, nextX));
        nextZ = Math.max(-0.4, Math.min(1.6, nextZ));
      }

      const current = workspace.items.find((i) => i.instanceId === dragging.instanceId);
      if (current) {
        updateItemTransform(dragging.instanceId, [
          nextX,
          current.position[1],
          nextZ,
        ]);
      }
    },
    [dragging, snapToGrid, deskMeta.widthCm, deskMeta.depthCm, workspace.items, updateItemTransform]
  );

  const stopDragging = useCallback(() => {
    if (dragging) setDragging(null);
  }, [dragging]);

  if (!webglSupported || viewMode === "2d-blueprint") {
    return (
      <Blueprint2DFallback
        workspace={workspace}
        selectedInstanceId={selectedInstanceId}
        issues={issues}
        snapToGrid={snapToGrid}
        onSelect={selectItem}
        onMoveItem={(id, pos) => updateItemTransform(id, pos)}
      />
    );
  }

  return (
    <div
      className="w-full h-full relative select-none"
      onPointerUp={stopDragging}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [1.95, 1.55, 2.25], fov: 40, near: 0.1, far: 30 }}
        onPointerMissed={() => selectItem(null)}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      >
        <Suspense fallback={<SceneLoader />}>
          <WorkspaceRoom
            backdrop={workspace.roomBackdrop}
            lighting={workspace.lighting}
            audio={workspace.audio}
            deskTopY={deskTopY}
            hasSpeakers={hasSpeakers}
            hasHeadphones={hasHeadphones}
          />

          {/* Invisible drag receiver plane while dragging an object */}
          {dragging && (
            <mesh
              position={[0, dragging.surface === "desk" ? deskTopY : 0, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              onPointerMove={handlePlanePointerMove}
              onPointerUp={stopDragging}
            >
              <planeGeometry args={[10, 10]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          )}

          {workspace.items.map((item) => {
            const product = getProductById(item.productId);
            if (!product) return null;
            const material =
              product.materials.find((m) => m.id === item.materialId) ??
              product.materials[0];
            return (
              <GLBProductMesh
                key={item.instanceId}
                item={item}
                product={product}
                material={material}
                deskTopY={deskTopY}
                isSelected={selectedInstanceId === item.instanceId}
                hasIssue={issueInstanceSet.has(item.instanceId)}
                lightingZones={workspace.lighting.zones}
                onSelect={selectItem}
                onDragStart={handleDragStart}
              />
            );
          })}

          <CameraRig
            preset={activeCameraPreset}
            cameraTick={cameraTick}
            isDraggingObject={Boolean(dragging)}
          />
        </Suspense>
      </Canvas>

      {/* Subtle Viewport Interaction Legend */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 hidden sm:flex items-center gap-4 px-3.5 py-1.5 bg-nexus-bg/85 border border-nexus-border rounded-sm font-mono text-[10px] text-nexus-muted">
        <span>ORBIT: Left Drag</span>
        <span className="text-nexus-borderStrong">|</span>
        <span>PAN: Right Drag</span>
        <span className="text-nexus-borderStrong">|</span>
        <span>SELECT: Click Item</span>
        <span className="text-nexus-borderStrong">|</span>
        <span className="text-nexus-text">MOVE: Click Selected + Drag</span>
      </div>
    </div>
  );
}
