"use client";

import { useRef, useState } from "react";
import { getProductById } from "@/data/catalog";
import { getDeskFootprint, getResolvedDimensionsCm } from "@/lib/engine/compatibility";
import { CompatibilityIssue, WorkspaceConfig } from "@/types/nexus";

interface Blueprint2DFallbackProps {
  workspace: WorkspaceConfig;
  selectedInstanceId: string | null;
  issues: CompatibilityIssue[];
  snapToGrid: boolean;
  onSelect: (instanceId: string | null) => void;
  onMoveItem: (instanceId: string, pos: [number, number, number]) => void;
}

export function Blueprint2DFallback({
  workspace,
  selectedInstanceId,
  issues,
  snapToGrid,
  onSelect,
  onMoveItem,
}: Blueprint2DFallbackProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const deskMeta = getDeskFootprint(workspace);

  // Scale: 1 meter = 320px in SVG coordinate space centered at (400, 260)
  const SCALE = 300;
  const CX = 400;
  const CY = 250;

  const deskW = (deskMeta.widthCm / 100) * SCALE;
  const deskD = (deskMeta.depthCm / 100) * SCALE;

  const errorIds = new Set(
    issues.filter((i) => i.severity === "error").flatMap((i) => i.affectedInstanceIds)
  );

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const viewX = ((e.clientX - rect.left) / rect.width) * 800;
    const viewY = ((e.clientY - rect.top) / rect.height) * 560;
    let meterX = (viewX - CX) / SCALE;
    let meterZ = (viewY - CY) / SCALE;

    if (snapToGrid) {
      meterX = Math.round(meterX * 50) / 50; // 2cm grid
      meterZ = Math.round(meterZ * 50) / 50;
    }

    meterX = Math.max(-1.1, Math.min(1.1, meterX));
    meterZ = Math.max(-0.55, Math.min(1.15, meterZ));
    const existing = workspace.items.find((i) => i.instanceId === draggingId);
    if (existing) {
      onMoveItem(draggingId, [meterX, existing.position[1], meterZ]);
    }
  };

  return (
    <div className="w-full h-full bg-[#0C0D0F] cad-grid-bg flex flex-col items-center justify-center p-4 relative select-none">
      <div className="absolute top-4 left-4 bg-nexus-surface/90 border border-nexus-border px-3 py-1.5 rounded-sm font-mono text-[11px] text-nexus-muted">
        2D ARCHITECTURAL PLAN · {deskMeta.widthCm} × {deskMeta.depthCm} cm · DRAG ITEMS TO REPOSITION
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 800 560"
        className="w-full h-full max-h-[680px]"
        onPointerMove={handlePointerMove}
        onPointerUp={() => setDraggingId(null)}
        onPointerLeave={() => setDraggingId(null)}
        onClick={() => onSelect(null)}
      >
        {/* Wall line */}
        <line
          x1={80}
          y1={CY - deskD / 2 - 48}
          x2={720}
          y2={CY - deskD / 2 - 48}
          stroke="#363C46"
          strokeWidth={4}
        />
        <text
          x={400}
          y={CY - deskD / 2 - 58}
          textAnchor="middle"
          fill="#6E6C66"
          fontSize={10}
          fontFamily="monospace"
        >
          REAR STUDIO WALL
        </text>

        {/* Desk outline */}
        <rect
          x={CX - deskW / 2}
          y={CY - deskD / 2}
          width={deskW}
          height={deskD}
          fill="#1B1815"
          stroke="#FF5A1F"
          strokeOpacity={0.55}
          strokeWidth={2}
          rx={2}
        />
        <text
          x={CX - deskW / 2 + 8}
          y={CY - deskD / 2 + 16}
          fill="#A3A098"
          fontSize={10}
          fontFamily="monospace"
        >
          {deskMeta.deskProduct?.name ?? "Desk"} ({deskMeta.widthCm}×{deskMeta.depthCm}cm)
        </text>

        {/* Spatial audio sweet-spot arcs */}
        {workspace.audio.showSpatialVisualizer && (
          <g opacity={0.45}>
            <line
              x1={CX - 0.52 * SCALE}
              y1={CY - 0.16 * SCALE}
              x2={CX}
              y2={CY + 0.72 * SCALE}
              stroke="#FF5A1F"
              strokeDasharray="4 4"
            />
            <line
              x1={CX + 0.52 * SCALE}
              y1={CY - 0.16 * SCALE}
              x2={CX}
              y2={CY + 0.72 * SCALE}
              stroke="#FF5A1F"
              strokeDasharray="4 4"
            />
            <circle cx={CX} cy={CY + 0.72 * SCALE} r={14} fill="none" stroke="#FF5A1F" />
          </g>
        )}

        {/* Placed Items */}
        {workspace.items.map((item) => {
          const product = getProductById(item.productId);
          if (!product || product.role === "desk") return null;
          const dims = getResolvedDimensionsCm(item, product);
          const w = Math.max(22, (dims.width / 100) * SCALE);
          const d = Math.max(16, (dims.depth / 100) * SCALE);
          const x = CX + item.position[0] * SCALE;
          const y = CY + item.position[2] * SCALE;
          const isSel = selectedInstanceId === item.instanceId;
          const hasErr = errorIds.has(item.instanceId);

          return (
            <g
              key={item.instanceId}
              transform={`translate(${x}, ${y}) rotate(${(-item.rotationY * 180) / Math.PI})`}
              className="cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.stopPropagation();
                onSelect(item.instanceId);
                if (product.placementSurface !== "wall") {
                  setDraggingId(item.instanceId);
                }
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <rect
                x={-w / 2}
                y={-d / 2}
                width={w}
                height={d}
                fill={
                  product.role === "desk-mat"
                    ? "rgba(42, 46, 54, 0.45)"
                    : isSel
                      ? "rgba(255, 90, 31, 0.25)"
                      : "rgba(32, 36, 42, 0.85)"
                }
                stroke={hasErr ? "#EF4444" : isSel ? "#FF5A1F" : "#4A515E"}
                strokeWidth={isSel || hasErr ? 2 : 1}
                rx={2}
              />
              <text
                x={0}
                y={3}
                textAnchor="middle"
                fill="#F2EFE9"
                fontSize={9}
                fontFamily="monospace"
                pointerEvents="none"
              >
                {product.name.slice(0, 14)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
