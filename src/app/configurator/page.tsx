"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { validateWorkspaceCompatibility } from "@/lib/engine/compatibility";
import { calculateWorkspacePricing } from "@/lib/engine/pricing";
import { decodeWorkspaceConfig } from "@/lib/engine/serialization";
import { useNexusStore } from "@/store/useNexusStore";
import { ConfiguratorTopBar } from "@/components/configurator/ConfiguratorTopBar";
import { ConfiguratorLeftRail } from "@/components/configurator/ConfiguratorLeftRail";
import dynamic from "next/dynamic";
import { ConfiguratorRightInspector } from "@/components/configurator/ConfiguratorRightInspector";

const WorkspaceCanvas = dynamic(
  () => import("@/components/configurator/WorkspaceCanvas").then((m) => m.WorkspaceCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-[#0B0C0E] font-mono text-xs text-nexus-muted">
        Initializing 3D WebGL Studio...
      </div>
    ),
  }
);

function ConfiguratorInner() {
  const searchParams = useSearchParams();
  const workspace = useNexusStore((s) => s.workspace);
  const loadWorkspaceConfig = useNexusStore((s) => s.loadWorkspaceConfig);
  const issuesRef = useRef<HTMLDivElement | null>(null);
  const loadedCfgParam = useRef<string | null>(null);

  useEffect(() => {
    const cfgParam = searchParams.get("cfg");
    if (cfgParam && cfgParam !== loadedCfgParam.current) {
      loadedCfgParam.current = cfgParam;
      const decoded = decodeWorkspaceConfig(cfgParam);
      if (decoded) {
        loadWorkspaceConfig(decoded, decoded.name);
      }
    }
  }, [searchParams, loadWorkspaceConfig]);

  const issues = useMemo(() => validateWorkspaceCompatibility(workspace), [workspace]);
  const pricing = useMemo(() => calculateWorkspacePricing(workspace), [workspace]);

  const scrollToIssues = () => {
    issuesRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <div className="flex-1 flex flex-col lg:h-[calc(100vh-3.5rem)] lg:overflow-hidden bg-nexus-bg">
      <ConfiguratorTopBar
        issues={issues}
        pricing={pricing}
        onScrollToIssues={scrollToIssues}
      />

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <ConfiguratorLeftRail />

        {/* Central 3D Viewport */}
        <section
          aria-label="Interactive 3D Workspace Viewport"
          className="flex-1 min-h-[440px] lg:min-h-0 relative bg-[#0B0C0E]"
        >
          <WorkspaceCanvas issues={issues} />
        </section>

        <ConfiguratorRightInspector
          issues={issues}
          pricing={pricing}
          issuesRef={issuesRef}
        />
      </div>
    </div>
  );
}

export default function ConfiguratorPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center bg-nexus-bg font-mono text-xs text-nexus-muted">
          Initializing NEXUS 3D Studio...
        </div>
      }
    >
      <ConfiguratorInner />
    </Suspense>
  );
}
