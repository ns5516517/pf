export type QualityPreference = "auto" | "eco" | "standard" | "ultra";
export type QualityTier = "eco" | "standard" | "ultra";

export interface QualityPreset {
  tier: QualityTier;
  label: string;
  pixelRatioCap: number;
  shadowMapSize: number;
  shadowsEnabled: boolean;
  localLightsEnabled: boolean;
  waterShimmerEnabled: boolean;
  starOpacityBoost: number;
  smokeEmitScale: number;
  terrainDetail: number;
  oceanDetail: number;
  scatterCount: number;
}

export const QUALITY_PRESETS: Record<QualityTier, QualityPreset> = {
  eco: {
    tier: "eco",
    label: "Smooth",
    pixelRatioCap: 1.1,
    shadowMapSize: 1024,
    shadowsEnabled: false,
    localLightsEnabled: false,
    waterShimmerEnabled: false,
    starOpacityBoost: 0.85,
    smokeEmitScale: 0.55,
    terrainDetail: 40,
    oceanDetail: 40,
    scatterCount: 720,
  },
  // Default tier = EXACT current graphics the user approved
  standard: {
    tier: "standard",
    label: "Default",
    pixelRatioCap: 1.75,
    shadowMapSize: 2048,
    shadowsEnabled: true,
    localLightsEnabled: false,
    waterShimmerEnabled: false,
    starOpacityBoost: 1.0,
    smokeEmitScale: 1.0,
    terrainDetail: 40,
    oceanDetail: 40,
    scatterCount: 720,
  },
  // Upgraded graphics for stronger GPUs with locked ~60 FPS headroom
  ultra: {
    tier: "ultra",
    label: "Enhanced",
    pixelRatioCap: 2.25,
    shadowMapSize: 4096,
    shadowsEnabled: true,
    localLightsEnabled: true,
    waterShimmerEnabled: true,
    starOpacityBoost: 1.35,
    smokeEmitScale: 1.35,
    terrainDetail: 46,
    oceanDetail: 44,
    scatterCount: 860,
  },
};

export interface HardwareCapability {
  score: number; // 0..100
  isStrongDevice: boolean;
  isLowEndDevice: boolean;
  prefersReducedMotion: boolean;
}

export function detectHardwareCapability(gl: WebGLRenderingContext | WebGL2RenderingContext | null): HardwareCapability {
  const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency || 4 : 4;
  const mem =
    typeof navigator !== "undefined" && "deviceMemory" in navigator
      ? Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4)
      : 4;
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;

  let gpuName = "";
  let isSoftware = false;
  let isDiscreteOrApple = false;
  if (gl) {
    try {
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      if (dbg) {
        gpuName = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "");
      }
    } catch {
      gpuName = "";
    }
    const lower = gpuName.toLowerCase();
    isSoftware =
      lower.includes("swiftshader") ||
      lower.includes("llvmpipe") ||
      lower.includes("software");
    isDiscreteOrApple =
      lower.includes("nvidia") ||
      lower.includes("rtx") ||
      lower.includes("gtx") ||
      lower.includes("radeon rx") ||
      lower.includes("apple m1") ||
      lower.includes("apple m2") ||
      lower.includes("apple m3") ||
      lower.includes("apple m4") ||
      lower.includes("arc a");
  }

  let score = 45;
  if (cores >= 8) score += 20;
  else if (cores >= 6) score += 10;
  else if (cores <= 2) score -= 25;

  if (mem >= 8) score += 15;
  else if (mem <= 2) score -= 20;

  if (isDiscreteOrApple) score += 25;
  if (isSoftware) score -= 50;
  if (reduced) score -= 15;

  score = Math.max(0, Math.min(100, score));

  return {
    score,
    isStrongDevice: score >= 75 && !isSoftware && !reduced,
    isLowEndDevice: score <= 28 || isSoftware,
    prefersReducedMotion: reduced,
  };
}
