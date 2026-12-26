"use client";

import * as THREE from "three";
import { ContactShadows, Environment, Grid, Lightformer } from "@react-three/drei";
import { AudioExperienceConfig, LightingEnvironmentConfig, WorkspaceConfig } from "@/types/nexus";

interface WorkspaceRoomProps {
  backdrop: WorkspaceConfig["roomBackdrop"];
  lighting: LightingEnvironmentConfig;
  audio: AudioExperienceConfig;
  deskTopY: number;
  hasSpeakers: boolean;
  hasHeadphones: boolean;
}

export function WorkspaceRoom({
  backdrop,
  lighting,
  audio,
  deskTopY,
  hasSpeakers,
  hasHeadphones,
}: WorkspaceRoomProps) {
  const isDay = lighting.mode === "day";
  const isStudio = lighting.mode === "studio";

  const bgColor = isDay ? "#1f2228" : isStudio ? "#15171c" : "#0b0c0e";
  const wallColor =
    backdrop === "concrete-loft"
      ? isDay
        ? "#363940"
        : "#1e2024"
      : backdrop === "acoustic-slat"
        ? "#141619"
        : "#111316";
  const floorColor = isDay ? "#23262c" : "#111215";

  const keyIntensity = isDay ? 2.2 : isStudio ? 1.65 : 0.85;
  const keyColor = isDay ? "#fff8ef" : "#f5ede2";

  const { deskUnderglow, monitorBias, pcInternal, wallPanels } = lighting.zones;

  return (
    <group>
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[bgColor, 5.5, 13]} />

      {/* Offline-safe procedural Studio HDR reflections */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={isDay ? 2.5 : 1.4}
            color="#fff7ee"
            scale={[5, 2, 1]}
            position={[0, 4, 2]}
          />
          <Lightformer
            form="rect"
            intensity={isDay ? 1.5 : 0.9}
            color="#dbe8ff"
            scale={[3, 2, 1]}
            position={[-4, 2, -1]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.1}
            color="#ffd9c2"
            scale={[3, 1.5, 1]}
            position={[4, 1.8, 1]}
            rotation={[0, -Math.PI / 2, 0]}
          />
        </group>
      </Environment>

      {/* Primary lighting rig */}
      <ambientLight intensity={lighting.ambientIntensity * (isDay ? 0.9 : 0.55)} />
      <directionalLight
        position={[2.6, 4.2, 3.2]}
        intensity={keyIntensity}
        color={keyColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
        shadow-camera-left={-2.5}
        shadow-camera-right={2.5}
        shadow-camera-top={2.5}
        shadow-camera-bottom={-2.5}
      />
      <directionalLight
        position={[-2.8, 2.2, -1.5]}
        intensity={isDay ? 0.7 : 0.35}
        color="#c8dcff"
      />

      {/* Zone RGB / Ambient Point Lights */}
      {monitorBias.enabled && (
        <pointLight
          position={[0, deskTopY + 0.38, -0.35]}
          color={monitorBias.color}
          intensity={monitorBias.intensity * 2.4}
          distance={2.6}
          decay={2}
        />
      )}
      {deskUnderglow.enabled && (
        <pointLight
          position={[0, deskTopY - 0.14, -0.38]}
          color={deskUnderglow.color}
          intensity={deskUnderglow.intensity * 2.2}
          distance={2.4}
          decay={2}
        />
      )}
      {pcInternal.enabled && (
        <pointLight
          position={[0.58, deskTopY + 0.25, -0.05]}
          color={pcInternal.color}
          intensity={pcInternal.intensity * 1.3}
          distance={1.4}
          decay={2}
        />
      )}
      {wallPanels.enabled && (
        <pointLight
          position={[0, deskTopY + 0.75, -0.52]}
          color={wallPanels.color}
          intensity={wallPanels.intensity * 1.9}
          distance={2.8}
          decay={2}
        />
      )}

      {/* Architectural Floor & CAD Grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[18, 18]} />
        <meshStandardMaterial color={floorColor} roughness={0.88} metalness={0.05} />
      </mesh>
      <Grid
        position={[0, 0.001, 0]}
        args={[10, 10]}
        cellSize={0.2}
        cellThickness={0.5}
        cellColor={isDay ? "#363b45" : "#1f232a"}
        sectionSize={1}
        sectionThickness={1}
        sectionColor={isDay ? "#4a515e" : "#2b303a"}
        fadeDistance={7}
        fadeStrength={1.5}
      />
      <ContactShadows
        position={[0, 0.002, 0]}
        opacity={isDay ? 0.45 : 0.65}
        scale={6}
        blur={2.2}
        far={2.5}
      />

      {/* Rear Architectural Wall */}
      <mesh position={[0, 1.8, -0.68]} receiveShadow>
        <boxGeometry args={[6.4, 3.6, 0.08]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} metalness={0.04} />
      </mesh>

      {/* Acoustic Vertical Wood/Charcoal Slat Backdrop */}
      {backdrop === "acoustic-slat" && (
        <group position={[0, 1.35, -0.63]}>
          {Array.from({ length: 27 }).map((_, i) => {
            const x = (i - 13) * 0.11;
            return (
              <mesh key={i} position={[x, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.042, 2.5, 0.024]} />
                <meshStandardMaterial color="#3c2a1e" roughness={0.68} metalness={0.04} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Concrete Loft Wall Seams */}
      {backdrop === "concrete-loft" && (
        <group position={[0, 1.4, -0.635]}>
          {[-1.5, 0, 1.5].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <boxGeometry args={[0.008, 2.8, 0.005]} />
              <meshStandardMaterial color="#121417" roughness={0.9} />
            </mesh>
          ))}
        </group>
      )}

      {/* Spatial Audio Geometry Visualizer Overlay (Visual Preview Only) */}
      {audio.showSpatialVisualizer && (
        <group position={[0, deskTopY + 0.16, 0]}>
          {/* Listening sweet-spot head position indicator */}
          <mesh position={[0, 0.3, 0.72]}>
            <sphereGeometry args={[0.075, 24, 24]} />
            <meshBasicMaterial color="#FF5A1F" wireframe transparent opacity={0.65} />
          </mesh>

          {/* Nearfield stereo dispersion cones */}
          {(hasSpeakers || audio.listeningMode === "nearfield-stereo") && (
            <>
              <mesh
                position={[-0.28, 0.08, 0.28]}
                rotation={[Math.PI / 2, 0, -0.42]}
              >
                <coneGeometry args={[0.38, 0.92, 24, 1, true]} />
                <meshBasicMaterial
                  color="#FF5A1F"
                  transparent
                  opacity={0.14}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh
                position={[0.28, 0.08, 0.28]}
                rotation={[Math.PI / 2, 0, 0.42]}
              >
                <coneGeometry args={[0.38, 0.92, 24, 1, true]} />
                <meshBasicMaterial
                  color="#FF5A1F"
                  transparent
                  opacity={0.14}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </>
          )}

          {/* Headphone spatial field sphere */}
          {(hasHeadphones || audio.listeningMode === "headphone-reference") && (
            <mesh position={[0, 0.3, 0.72]}>
              <sphereGeometry args={[0.34, 24, 18]} />
              <meshBasicMaterial
                color="#7CC4FF"
                wireframe
                transparent
                opacity={0.16}
              />
            </mesh>
          )}

          {/* Surround ring */}
          {audio.listeningMode === "surround-sim" && (
            <mesh position={[0, 0.12, 0.72]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.58, 0.62, 48]} />
              <meshBasicMaterial
                color="#FF5A1F"
                transparent
                opacity={0.45}
                side={THREE.DoubleSide}
              />
            </mesh>
          )}
        </group>
      )}
    </group>
  );
}
