"use client";

import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import gsap from "gsap";
import { CameraPresetId } from "@/store/useNexusStore";

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { pos: [1.95, 1.55, 2.25], target: [0, 0.72, 0] },
  cockpit: { pos: [0, 1.24, 1.15], target: [0, 0.94, -0.2] },
  desk: { pos: [0.95, 1.38, 1.25], target: [0, 0.78, 0.04] },
  pc: { pos: [1.32, 1.18, 0.65], target: [0.56, 0.92, -0.08] },
  audio: { pos: [-1.25, 1.25, 1.05], target: [-0.2, 0.88, 0.05] },
  top: { pos: [0, 2.85, 0.08], target: [0, 0.74, 0] },
};

interface CameraRigProps {
  preset: CameraPresetId;
  cameraTick: number;
  isDraggingObject: boolean;
}

export function CameraRig({ preset, cameraTick, isDraggingObject }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset] ?? CAMERA_PRESETS.overview;
    const controls = controlsRef.current;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      camera.position.set(...cfg.pos);
      if (controls) {
        controls.target.set(...cfg.target);
        controls.update();
      }
      return;
    }

    gsap.to(camera.position, {
      x: cfg.pos[0],
      y: cfg.pos[1],
      z: cfg.pos[2],
      duration: 0.75,
      ease: "power2.out",
    });

    if (controls) {
      gsap.to(controls.target, {
        x: cfg.target[0],
        y: cfg.target[1],
        z: cfg.target[2],
        duration: 0.75,
        ease: "power2.out",
        onUpdate: () => controls.update(),
      });
    }
  }, [preset, cameraTick, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!isDraggingObject}
      enableDamping
      dampingFactor={0.08}
      minDistance={0.75}
      maxDistance={5.2}
      maxPolarAngle={Math.PI / 2 - 0.04}
      minPolarAngle={0.12}
    />
  );
}
