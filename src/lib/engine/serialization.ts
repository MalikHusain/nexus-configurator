import { WorkspaceConfig } from "@/types/nexus";

export function encodeWorkspaceConfig(config: WorkspaceConfig): string {
  const json = JSON.stringify(config);
  if (typeof window === "undefined") {
    return Buffer.from(json, "utf-8").toString("base64url");
  }
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeWorkspaceConfig(encoded: string): WorkspaceConfig | null {
  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const json =
      typeof window === "undefined"
        ? Buffer.from(padded, "base64").toString("utf-8")
        : new TextDecoder().decode(
            Uint8Array.from(atob(padded), (c) => c.charCodeAt(0))
          );
    const parsed = JSON.parse(json) as WorkspaceConfig;
    if (!parsed || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}
