"use client";

import { Suspense, useEffect, useMemo } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import { MaterialOption, Product } from "@/types/nexus";

function TurntableMesh({
  modelPath,
  material,
  role,
}: {
  modelPath: string;
  material: MaterialOption;
  role: Product["role"];
}) {
  const gltf = useGLTF(modelPath);
  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  useEffect(() => {
    scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (!obj.material) return;
      if (!obj.userData.cloned) {
        obj.material = (obj.material as THREE.Material).clone();
        obj.userData.cloned = true;
      }
      if (obj.name === "surface_primary") {
        const m = obj.material as THREE.MeshStandardMaterial;
        m.color.set(material.hex);
        m.roughness = material.roughness;
        m.metalness = material.metalness;
      }
    });
  }, [scene, material]);

  const yOffset = role === "lighting-bar" ? -0.35 : role === "lighting-strip" ? 0.2 : 0;
  const scale = role === "desk" ? 0.72 : role === "chair" ? 0.88 : 1.35;

  return (
    <group position={[0, yOffset, 0]} scale={scale}>
      <primitive object={scene} />
    </group>
  );
}

interface ProductStage3DProps {
  product: Product;
  material: MaterialOption;
}

export function ProductStage3D({ product, material }: ProductStage3DProps) {
  const isDeskOrChair = product.role === "desk" || product.role === "chair";
  const camPos: [number, number, number] = isDeskOrChair
    ? [1.5, 1.15, 1.75]
    : [0.85, 0.65, 1.05];

  return (
    <div className="w-full h-full min-h-[340px] bg-[#111316] border border-nexus-border rounded-sm relative overflow-hidden">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: camPos, fov: 38, near: 0.05, far: 20 }}
      >
        <color attach="background" args={["#111316"]} />
        <Environment resolution={256}>
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#fff7ee"
            scale={[4, 2, 1]}
            position={[0, 3, 2]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#c8ddff"
            scale={[3, 2, 1]}
            position={[-3, 1.5, 0]}
            rotation={[0, Math.PI / 2, 0]}
          />
        </Environment>
        <ambientLight intensity={0.45} />
        <directionalLight position={[2, 3, 2.5]} intensity={1.7} castShadow />
        <Suspense fallback={null}>
          <TurntableMesh
            modelPath={product.modelPath}
            material={material}
            role={product.role}
          />
          <ContactShadows position={[0, -0.001, 0]} opacity={0.55} scale={4} blur={2} />
        </Suspense>
        <OrbitControls
          autoRotate
          autoRotateSpeed={1.2}
          enablePan={false}
          minDistance={0.5}
          maxDistance={3.5}
        />
      </Canvas>
      <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 bg-nexus-bg/85 border border-nexus-border rounded-sm font-mono text-[10px] text-nexus-muted">
        LIVE 3D MODEL · DRAG TO ROTATE · {material.name.toUpperCase()}
      </div>
    </div>
  );
}
