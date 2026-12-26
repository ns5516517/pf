"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { STATIONS, type StationId } from "@/data/stations";
import {
  QUALITY_PRESETS,
  detectHardwareCapability,
  type QualityPreference,
  type QualityTier,
} from "@/utils/quality";

interface MiniWorldCanvasProps {
  mode: "hero" | "station" | "overview";
  activeId: StationId;
  activeSkillColor: "cyan" | "pink" | null;
  lanternBurstCount: number;
  planeLaunchCount: number;
  qualityPref: QualityPreference;
  onSelectStation: (id: StationId) => void;
  onMovingChange?: (moving: boolean) => void;
  onQualityTierChange?: (tier: QualityTier, fps: number) => void;
}

interface LabelPos {
  id: StationId;
  text: string;
  x: number;
  y: number;
  visible: boolean;
}

const PLANET_R = 4.2;

// Silky-smooth sweeping railway loop (1.27x great circle, maxTurn 2.9° — ZERO sharp 90° hairpins!)
function trackDir(u: number): THREE.Vector3 {
  const a = u * Math.PI * 2;
  const lat = 0.58 * Math.sin(2 * a) + 0.16 * Math.cos(2 * a - 0.5);
  return new THREE.Vector3(
    Math.cos(lat) * Math.cos(a),
    Math.sin(lat),
    Math.cos(lat) * Math.sin(a)
  ).normalize();
}

function trackFrame(u: number) {
  const n = trackDir(u);
  const pPrev = trackDir((u - 0.003 + 1) % 1);
  const pNext = trackDir((u + 0.003) % 1);
  const tangent = pNext.clone().sub(pPrev).normalize();
  const binormal = new THREE.Vector3().crossVectors(tangent, n).normalize();
  const normal = new THREE.Vector3().crossVectors(binormal, tangent).normalize();
  return { tangent, normal, binormal };
}

function hash3(x: number, y: number, z: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

function valNoise(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);

  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);

  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;
  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;
  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3(x: number, y: number, z: number): number {
  let v = 0;
  let amp = 0.52;
  let freq = 1.0;
  for (let i = 0; i < 4; i++) {
    v += (valNoise(x * freq, y * freq, z * freq) * 2 - 1) * amp;
    freq *= 2.08;
    amp *= 0.48;
  }
  return v;
}

function ridged3(x: number, y: number, z: number): number {
  let v = 0;
  let amp = 0.55;
  let freq = 1.0;
  for (let i = 0; i < 3; i++) {
    const n = valNoise(x * freq, y * freq, z * freq) * 2 - 1;
    const r = 1 - Math.abs(n);
    v += r * r * amp;
    freq *= 2.15;
    amp *= 0.46;
  }
  return v;
}

function createChartTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#1f2438";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "rgba(77,242,230,0.18)";
    ctx.lineWidth = 2;
    for (let x = 24; x < 256; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 12);
      ctx.lineTo(x, 116);
      ctx.stroke();
    }
    ctx.strokeStyle = "#4df2e6";
    ctx.lineWidth = 6;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(16, 88);
    ctx.lineTo(54, 62);
    ctx.lineTo(88, 76);
    ctx.lineTo(130, 38);
    ctx.lineTo(168, 56);
    ctx.lineTo(206, 26);
    ctx.lineTo(240, 42);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSignTexture(title: string, sub?: string, bg = "#e8d8b8", fg = "#2a1812"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = "#6e4730";
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 246, 86);
    ctx.fillStyle = fg;
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title, 128, sub ? 37 : 49);
    if (sub) {
      ctx.font = "bold 17px sans-serif";
      ctx.fillStyle = "#a33c2b";
      ctx.fillText(sub, 128, 69);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createZTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64);
    ctx.fillStyle = "#f3e6c8";
    ctx.font = "bold 52px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Z", 32, 34);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createClockTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f6f0e3";
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3c3244";
    ctx.lineWidth = 8;
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
      ctx.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52);
      ctx.lineWidth = i % 3 === 0 ? 4 : 2;
      ctx.stroke();
    }
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.lineTo(64, 30);
    ctx.moveTo(64, 64);
    ctx.lineTo(90, 64);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createGalleryArtTexture(
  label: string,
  sub: string,
  accent: string,
  imageSrc?: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const drawFallback = () => {
    if (!ctx) return;
    ctx.fillStyle = "#2b213d";
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = accent;
    ctx.fillRect(16, 16, 224, 224);
    ctx.strokeStyle = "rgba(243,230,200,0.45)";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 208, 208);
    ctx.fillStyle = "#f3e6c8";
    ctx.font = "bold 30px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 128, sub ? 112 : 128);
    if (sub) {
      ctx.font = "bold 20px monospace";
      ctx.fillStyle = "rgba(243,230,200,0.85)";
      ctx.fillText(sub, 128, 152);
    }
    tex.needsUpdate = true;
  };

  drawFallback();

  if (imageSrc && typeof window !== "undefined") {
    const img = new window.Image();
    img.onload = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, 256, 256);
      const scale = Math.max(256 / img.naturalWidth, 256 / img.naturalHeight);
      const sw = 256 / scale;
      const sh = 256 / scale;
      const sx = (img.naturalWidth - sw) / 2;
      const sy = 0; // keep top (head/face) framed cleanly
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 256, 256);
      ctx.strokeStyle = "rgba(243,230,200,0.65)";
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, 248, 248);
      tex.needsUpdate = true;
    };
    img.src = imageSrc;
  }

  return tex;
}

// Average normals across coincident vertices so non-indexed geometry renders buttery smooth!
function smoothSharedNormals(geo: THREE.BufferGeometry): THREE.BufferGeometry {
  const pos = geo.getAttribute("position");
  geo.computeVertexNormals();
  const nrm = geo.getAttribute("normal");
  const acc = new Map<string, [number, number, number]>();
  for (let i = 0; i < pos.count; i++) {
    const key = `${Math.round(pos.getX(i) * 1000)}_${Math.round(pos.getY(i) * 1000)}_${Math.round(pos.getZ(i) * 1000)}`;
    const prev = acc.get(key);
    const nx = nrm.getX(i);
    const ny = nrm.getY(i);
    const nz = nrm.getZ(i);
    if (prev) {
      prev[0] += nx;
      prev[1] += ny;
      prev[2] += nz;
    } else {
      acc.set(key, [nx, ny, nz]);
    }
  }
  for (let i = 0; i < pos.count; i++) {
    const key = `${Math.round(pos.getX(i) * 1000)}_${Math.round(pos.getY(i) * 1000)}_${Math.round(pos.getZ(i) * 1000)}`;
    const sum = acc.get(key)!;
    const len = Math.hypot(sum[0], sum[1], sum[2]) || 1;
    nrm.setXYZ(i, sum[0] / len, sum[1] / len, sum[2] / len);
  }
  nrm.needsUpdate = true;
  return geo;
}

function facetJitter(geo: THREE.BufferGeometry, amount: number, seedOff = 0): THREE.BufferGeometry {
  const nonIdx = geo.index ? geo.toNonIndexed() : geo.clone();
  const pos = nonIdx.getAttribute("position");
  const cache = new Map<string, [number, number, number]>();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const key = `${Math.round(x * 1000)}_${Math.round(y * 1000)}_${Math.round(z * 1000)}`;
    let shifted = cache.get(key);
    if (!shifted) {
      const dx = (hash3(x + seedOff, y, z) - 0.5) * 2 * amount;
      const dy = (hash3(y + seedOff, z, x) - 0.5) * 2 * amount;
      const dz = (hash3(z + seedOff, x, y) - 0.5) * 2 * amount;
      shifted = [x + dx, y + dy, z + dz];
      cache.set(key, shifted);
    }
    pos.setXYZ(i, shifted[0], shifted[1], shifted[2]);
  }
  return smoothSharedNormals(nonIdx);
}

export function MiniWorldCanvas({
  mode,
  activeId,
  activeSkillColor,
  lanternBurstCount,
  planeLaunchCount,
  qualityPref,
  onSelectStation,
  onMovingChange,
  onQualityTierChange,
}: MiniWorldCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [labels, setLabels] = useState<LabelPos[]>([]);

  const stateRef = useRef({
    mode,
    activeId,
    activeSkillColor,
    lanternBurstCount,
    planeLaunchCount,
    qualityPref,
  });

  const applyTierRef = useRef<((tier: QualityTier) => void) | null>(null);

  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.activeId = activeId;
    stateRef.current.activeSkillColor = activeSkillColor;
  }, [mode, activeId, activeSkillColor]);

  useEffect(() => {
    stateRef.current.qualityPref = qualityPref;
    if (qualityPref !== "auto" && applyTierRef.current) {
      applyTierRef.current(qualityPref);
    }
  }, [qualityPref]);

  const triggerLanternRef = useRef<(() => void) | null>(null);
  const triggerPlaneRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (lanternBurstCount > 0 && triggerLanternRef.current) {
      triggerLanternRef.current();
    }
  }, [lanternBurstCount]);

  useEffect(() => {
    if (planeLaunchCount > 0 && triggerPlaneRef.current) {
      triggerPlaneRef.current();
    }
  }, [planeLaunchCount]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    camera.position.set(0, 2.2, 15.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    const hwCap = detectHardwareCapability(renderer.getContext());
    // Default = EXACT current graphics ("standard"); only jump straight down on software/low-end GPUs
    let activeTier: QualityTier =
      stateRef.current.qualityPref !== "auto"
        ? stateRef.current.qualityPref
        : hwCap.isLowEndDevice
          ? "eco"
          : "standard";
    const initialPreset = QUALITY_PRESETS[activeTier];

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, initialPreset.pixelRatioCap));
    renderer.shadowMap.enabled = initialPreset.shadowsEnabled;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    // --- 4:00–5:00 PM EARLY EVENING / GOLDEN-HOUR LIGHTING (lighter, softer shadows!) ---
    const hemi = new THREE.HemisphereLight(0xf6edff, 0x7e6e8f, 1.38);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffe3b0, 2.25);
    sun.position.set(-11, 10, 8);
    sun.castShadow = initialPreset.shadowsEnabled;
    sun.shadow.mapSize.set(initialPreset.shadowMapSize, initialPreset.shadowMapSize);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 34;
    const d = 6.8;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0004;
    scene.add(sun);

    const rim = new THREE.DirectionalLight(0xf2a8c2, 0.78);
    rim.position.set(10, 0, -8);
    scene.add(rim);

    const fill = new THREE.DirectionalLight(0xa3c4f5, 0.82);
    fill.position.set(8, 7, 5);
    scene.add(fill);

    // --- FAINT EARLY-EVENING STARS (barely visible at 4:30 PM) ---
    const starCount = 320;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 24 + Math.random() * 26;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xfff5e0,
      size: 0.11,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // --- PRECOMPUTE 1.82x LONGER TRACK, 3 WATER BRIDGE CROSSINGS & ODD/EVEN STATION PLATEAUS ---
    const trackSamples = Array.from({ length: 180 }, (_, i) => trackDir(i / 180));
    function minTrackAngle(dir: THREE.Vector3) {
      let best = 99;
      for (let i = 0; i < trackSamples.length; i++) {
        const dot = Math.max(-1, Math.min(1, dir.dot(trackSamples[i])));
        const ang = Math.acos(dot);
        if (ang < best) best = ang;
      }
      return best;
    }

    const bridgeUs = [0.055, 0.388, 0.722];
    const bridgePts = bridgeUs.map((u) => trackDir(u));
    function minBridgeAngle(dir: THREE.Vector3) {
      let best = 99;
      for (let i = 0; i < bridgePts.length; i++) {
        const ang = Math.acos(Math.max(-1, Math.min(1, dir.dot(bridgePts[i]))));
        if (ang < best) best = ang;
      }
      return best;
    }

    // Alternating LEFT (even index, negative sideOffset) and RIGHT (odd index, positive sideOffset)!
    const stationPads = STATIONS.map((st, idx) => {
      const n = trackDir(st.trackU);
      const { binormal } = trackFrame(st.trackU);
      const dir = n.clone().addScaledVector(binormal, st.sideOffset / PLANET_R).normalize();
      const padRadius = st.id === "education" || st.id === "experience" || st.id === "projects" ? 0.28 : 0.24;
      return { id: st.id, dir, r: padRadius, sideSign: idx % 2 === 0 ? -1 : 1 };
    });

    function minStationAngle(dir: THREE.Vector3) {
      let best = 99;
      for (let i = 0; i < stationPads.length; i++) {
        const ang = Math.acos(Math.max(-1, Math.min(1, dir.dot(stationPads[i].dir))));
        if (ang < best) best = ang;
      }
      return best;
    }

    // 7 organic lakes & ponds (~20% total water including winding rivers!)
    const lakes = [
      { d: new THREE.Vector3(0.22, 0.72, 0.66).normalize(), r: 0.34 },
      { d: new THREE.Vector3(-0.34, 0.82, -0.46).normalize(), r: 0.33 },
      { d: new THREE.Vector3(0.38, -0.78, 0.48).normalize(), r: 0.35 },
      { d: new THREE.Vector3(-0.48, -0.76, -0.44).normalize(), r: 0.33 },
      { d: new THREE.Vector3(0.78, -0.4, -0.48).normalize(), r: 0.28 },
      { d: new THREE.Vector3(-0.74, -0.32, 0.58).normalize(), r: 0.28 },
      { d: new THREE.Vector3(0.1, 0.05, -0.99).normalize(), r: 0.27 },
    ];

    // Calibrated heightfield target: ~65% Green | ~10% Mountain/Rock | ~5% Sand | ~20% Water!
    function heightField(nx: number, ny: number, nz: number): number {
      const dir = new THREE.Vector3(nx, ny, nz);
      const hills = fbm3(nx * 2.8 + 1.1, ny * 2.8 - 0.7, nz * 2.8 + 2.0) * 0.24;
      const micro = fbm3(nx * 5.5 + 3.2, ny * 5.5 + 1.7, nz * 5.5 - 2.8) * 0.09;
      const ridge = ridged3(nx * 3.6 - 0.5, ny * 3.6 + 1.2, nz * 3.6 - 1.4);

      let h = 0.18 + hills + micro;

      // Alpine mountain ranges (~10% of planet surface)
      const m1 = Math.exp(-((nx + 0.82) ** 2 + (ny - 0.38) ** 2 + (nz + 0.15) ** 2) * 5.8);
      const m2 = Math.exp(-((nx - 0.06) ** 2 + (ny - 0.9) ** 2 + (nz - 0.42) ** 2) * 6.8);
      const m3 = Math.exp(-((nx + 0.28) ** 2 + (ny + 0.88) ** 2 + (nz + 0.38) ** 2) * 6.5);
      h += (m1 * 0.58 + m2 * 0.54 + m3 * 0.5) * (0.6 + ridge * 0.78);

      // Winding rivers & streams
      const riv = Math.abs(fbm3(nx * 3.1 + 4.7, ny * 3.1 - 2.1, nz * 3.1 + 1.3));
      if (riv < 0.096 && h < 0.44) {
        const k = 1 - riv / 0.096;
        h -= k * k * 0.52;
      }

      // Organic lakes & ponds
      for (let i = 0; i < lakes.length; i++) {
        const lk = lakes[i];
        const ang = Math.acos(Math.max(-1, Math.min(1, dir.dot(lk.d))));
        const wobble = lk.r + fbm3(nx * 6 + i, ny * 6, nz * 6) * 0.07;
        if (ang < wobble * 1.38) {
          const k = Math.max(0, 1 - ang / (wobble * 1.38));
          h -= k * k * 0.64;
        }
      }

      // Carve 3 scenic river/lake crossings directly under the railway for proper RAIL BRIDGES!
      for (let i = 0; i < bridgePts.length; i++) {
        const ang = Math.acos(Math.max(-1, Math.min(1, dir.dot(bridgePts[i]))));
        if (ang < 0.175) {
          const k = 1 - ang / 0.175;
          h -= k * k * 0.56;
        }
      }

      // Keep rest of railway corridor gently grounded on solid green land
      const td = minTrackAngle(dir);
      const bd = minBridgeAngle(dir);
      if (td < 0.1 && bd > 0.13) {
        const tf = Math.cos((td / 0.1) * Math.PI * 0.5);
        h = h * (1 - tf * tf * 0.64) + Math.max(0.16, h) * (tf * tf * 0.64);
      }

      // Guaranteed solid green land plateau under EVERY single station footprint!
      for (let i = 0; i < stationPads.length; i++) {
        const sp = stationPads[i];
        const ang = Math.acos(Math.max(-1, Math.min(1, dir.dot(sp.dir))));
        if (ang < sp.r) {
          const t = 1 - ang / sp.r;
          const sm = t * t * (3 - 2 * t);
          h = h * (1 - sm * 0.96) + 0.22 * (sm * 0.96);
        }
      }
      return h;
    }

    function surfaceRadius(dir: THREE.Vector3): number {
      const h = heightField(dir.x, dir.y, dir.z);
      return h < 0.03 ? PLANET_R - 0.1 + Math.max(-0.22, h) * 0.24 : PLANET_R + 0.02 + h * 0.52;
    }

    function trackRadius(u: number): number {
      const n = trackDir(u);
      const h = heightField(n.x, n.y, n.z);
      // Follows land elevation smoothly; keeps level elevated bridge deck across water crossings!
      return PLANET_R + 0.02 + Math.max(0.18, h) * 0.52 + 0.045;
    }

    const planetGroup = new THREE.Group();
    scene.add(planetGroup);

    // --- DETAIL 40 ULTRA-SMOOTH TURQUOISE WATER SPHERE (33,620 smooth triangles!) ---
    const waterLevelR = PLANET_R + 0.02 + 0.032 * 0.52;
    const oceanGeo = new THREE.IcosahedronGeometry(waterLevelR, 40);
    const oceanPos = oceanGeo.getAttribute("position");
    const oceanColors = new Float32Array(oceanPos.count * 3);
    const ocShallow = new THREE.Color(0x45b6bc);
    const ocMid = new THREE.Color(0x369fa8);
    const ocDeep = new THREE.Color(0x2a808d);
    const ocTmp = new THREE.Color();
    // Smooth continuous per-vertex ocean colors (zero hard triangle checkerboard!)
    for (let i = 0; i < oceanPos.count; i++) {
      const vx = oceanPos.getX(i);
      const vy = oceanPos.getY(i);
      const vz = oceanPos.getZ(i);
      const w = 0.5 + 0.5 * fbm3(vx * 0.65, vy * 0.65, vz * 0.65);
      ocTmp.copy(ocDeep).lerp(ocMid, Math.min(1, w * 1.4)).lerp(ocShallow, Math.max(0, (w - 0.5) * 1.6));
      oceanColors[i * 3] = ocTmp.r;
      oceanColors[i * 3 + 1] = ocTmp.g;
      oceanColors[i * 3 + 2] = ocTmp.b;
    }
    oceanGeo.setAttribute("color", new THREE.BufferAttribute(oceanColors, 3));
    smoothSharedNormals(oceanGeo);
    const oceanMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.44,
      metalness: 0.04,
      flatShading: false,
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.receiveShadow = true;
    planetGroup.add(oceanMesh);

    // --- DETAIL 40 ULTRA-SMOOTH TERRAIN (33,620 smooth interpolated triangles!) ---
    const rawGeo = new THREE.IcosahedronGeometry(PLANET_R, 40);
    const posAttr = rawGeo.getAttribute("position");
    const jitterCache = new Map<string, THREE.Vector3>();
    const vBase = new THREE.Vector3();

    for (let i = 0; i < posAttr.count; i++) {
      vBase.fromBufferAttribute(posAttr, i).normalize();
      const key = `${Math.round(vBase.x * 10000)}_${Math.round(vBase.y * 10000)}_${Math.round(vBase.z * 10000)}`;
      let displaced = jitterCache.get(key);
      if (!displaced) {
        const jAmt = 0.0085;
        const jx = (hash3(vBase.x * 15.1, vBase.y * 21.3, vBase.z * 9.7) - 0.5) * 2 * jAmt;
        const jy = (hash3(vBase.y * 19.7, vBase.z * 13.1, vBase.x * 25.3) - 0.5) * 2 * jAmt;
        const jz = (hash3(vBase.z * 23.3, vBase.x * 7.9, vBase.y * 17.1) - 0.5) * 2 * jAmt;
        const dir = vBase.clone().add(new THREE.Vector3(jx, jy, jz)).normalize();
        const r = surfaceRadius(dir);
        displaced = dir.multiplyScalar(r);
        jitterCache.set(key, displaced);
      }
      posAttr.setXYZ(i, displaced.x, displaced.y, displaced.z);
    }

    const colorArr = new Float32Array(posAttr.count * 3);
    const cSandL = new THREE.Color(0xecd4a1);
    const cSandD = new THREE.Color(0xdac086);
    const cGrass1 = new THREE.Color(0x90cb4b);
    const cGrass2 = new THREE.Color(0x70ad42);
    const cGrass3 = new THREE.Color(0x528836);
    const cCliff = new THREE.Color(0x7a6d62);
    const cRock = new THREE.Color(0x948474);
    const cRockL = new THREE.Color(0xa99a8b);
    const cSnow = new THREE.Color(0xf0f4f9);
    const cSnowShade = new THREE.Color(0xdce5f0);
    const cLakeBed = new THREE.Color(0x4a979e);
    const p0 = new THREE.Vector3();
    const p1 = new THREE.Vector3();
    const p2 = new THREE.Vector3();
    const e1 = new THREE.Vector3();
    const e2 = new THREE.Vector3();
    const fNorm = new THREE.Vector3();
    const radial = new THREE.Vector3();

    // Smooth continuous per-vertex terrain colors (blends sand -> lush greens -> rock -> snow seamlessly!)
    const vTmpCol = new THREE.Color();
    const vDirTmp = new THREE.Vector3();
    for (let i = 0; i < posAttr.count; i++) {
      vDirTmp.fromBufferAttribute(posAttr, i);
      const rLen = vDirTmp.length();
      vDirTmp.normalize();
      const h = (rLen - (PLANET_R + 0.02)) / 0.52;
      const gBlend = 0.5 + 0.5 * fbm3(vDirTmp.x * 4.2, vDirTmp.y * 4.2, vDirTmp.z * 4.2);

      if (rLen < waterLevelR - 0.004) {
        vTmpCol.copy(cLakeBed);
      } else if (h < 0.068) {
        const k = Math.max(0, Math.min(1, (h - 0.02) / 0.048));
        vTmpCol.copy(cSandD).lerp(cSandL, k);
      } else if (h < 0.115) {
        const k = (h - 0.068) / 0.047;
        vTmpCol.copy(cSandL).lerp(cGrass1, k);
      } else if (h < 0.38) {
        vTmpCol.copy(cGrass3).lerp(cGrass2, Math.min(1, gBlend * 1.45)).lerp(cGrass1, Math.max(0, (gBlend - 0.48) * 1.55));
      } else if (h < 0.46) {
        const k = (h - 0.38) / 0.08;
        vTmpCol.copy(cGrass2).lerp(cRock, k);
      } else if (h < 0.64) {
        const k = (h - 0.46) / 0.18;
        vTmpCol.copy(cCliff).lerp(cRockL, k * 0.8 + gBlend * 0.2);
      } else {
        const k = Math.max(0, Math.min(1, (h - 0.64) / 0.1));
        vTmpCol.copy(cRockL).lerp(cSnowShade, k).lerp(cSnow, k * 0.85);
      }

      colorArr[i * 3] = vTmpCol.r;
      colorArr[i * 3 + 1] = vTmpCol.g;
      colorArr[i * 3 + 2] = vTmpCol.b;
    }
    rawGeo.setAttribute("color", new THREE.BufferAttribute(colorArr, 3));
    smoothSharedNormals(rawGeo);
    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.84,
      metalness: 0.02,
      flatShading: false,
    });
    const terrainMesh = new THREE.Mesh(rawGeo, terrainMat);
    terrainMesh.castShadow = true;
    terrainMesh.receiveShadow = true;
    planetGroup.add(terrainMesh);

    // --- LONG TERRAIN-FOLLOWING RAILWAY TRACK + FULL BRIDGES OVER WATER ---
    const TRACK_SEGS = 280; // super smooth along the 1.27x sweeping curve!
    const segStepLen = ((Math.PI * 2 * 1.27 * (PLANET_R + 0.16)) / TRACK_SEGS) * 1.12;
    const sleeperGeo = new THREE.BoxGeometry(0.048, 0.024, 0.36);
    const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x7b5034, roughness: 0.84, flatShading: false });
    const railGeo = new THREE.BoxGeometry(segStepLen, 0.038, 0.034);
    const railMat = new THREE.MeshStandardMaterial({ color: 0xcad2de, roughness: 0.34, metalness: 0.8, flatShading: false });
    const bedGeo = new THREE.BoxGeometry(segStepLen * 1.04, 0.044, 0.32);
    const bedMat = new THREE.MeshStandardMaterial({ color: 0x7b7168, roughness: 0.92, flatShading: false });

    // Bridge-specific parts (deck planks, tall stone/wood piers, truss railings & cross-beams!)
    const bridgeDeckGeo = new THREE.BoxGeometry(segStepLen * 1.06, 0.055, 0.44);
    const bridgeDeckMat = new THREE.MeshStandardMaterial({ color: 0x8f6241, roughness: 0.84, flatShading: false });
    const bridgeRailGeo = new THREE.BoxGeometry(segStepLen * 1.08, 0.032, 0.03);
    const bridgePostGeo = new THREE.BoxGeometry(0.038, 0.16, 0.038);
    const bridgePierGeo = new THREE.BoxGeometry(0.085, 0.56, 0.38);
    const bridgePierMat = new THREE.MeshStandardMaterial({ color: 0x6f6861, roughness: 0.9, flatShading: false });
    const bridgeWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3c28, roughness: 0.86, flatShading: false });

    const sleepersIM = new THREE.InstancedMesh(sleeperGeo, sleeperMat, TRACK_SEGS);
    const bedIM = new THREE.InstancedMesh(bedGeo, bedMat, TRACK_SEGS);
    const railIM = new THREE.InstancedMesh(railGeo, railMat, TRACK_SEGS * 2);
    sleepersIM.receiveShadow = true;
    bedIM.receiveShadow = true;

    const deckMats: THREE.Matrix4[] = [];
    const pierMats: THREE.Matrix4[] = [];
    const guardRailMats: THREE.Matrix4[] = [];
    const postMats: THREE.Matrix4[] = [];

    const dummy = new THREE.Object3D();
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < TRACK_SEGS; i++) {
      const u = i / TRACK_SEGS;
      const n = trackDir(u);
      const { tangent, normal, binormal } = trackFrame(u);
      m4.makeBasis(tangent, normal, binormal);
      const tR = trackRadius(u);
      const basePos = n.clone().multiplyScalar(tR);

      dummy.position.copy(basePos).addScaledVector(normal, 0.025);
      dummy.quaternion.setFromRotationMatrix(m4);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      sleepersIM.setMatrixAt(i, dummy.matrix);

      dummy.position.copy(basePos).addScaledVector(normal, -0.022);
      dummy.updateMatrix();
      bedIM.setMatrixAt(i, dummy.matrix);

      for (let side = 0; side < 2; side++) {
        const s = side === 0 ? -0.12 : 0.12;
        dummy.position.copy(basePos).addScaledVector(normal, 0.056).addScaledVector(binormal, s);
        dummy.updateMatrix();
        railIM.setMatrixAt(i * 2 + side, dummy.matrix);
      }

      const surfH = heightField(n.x, n.y, n.z);
      const overWater = surfH < 0.085;
      if (overWater) {
        // Wide wooden bridge deck
        dummy.position.copy(basePos).addScaledVector(normal, -0.018);
        dummy.quaternion.setFromRotationMatrix(m4);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        deckMats.push(dummy.matrix.clone());

        // Left & right bridge guardrails & posts
        for (const s of [-0.205, 0.205]) {
          dummy.position.copy(basePos).addScaledVector(normal, 0.125).addScaledVector(binormal, s);
          dummy.updateMatrix();
          guardRailMats.push(dummy.matrix.clone());
          if (i % 2 === 0) {
            dummy.position.copy(basePos).addScaledVector(normal, 0.06).addScaledVector(binormal, s);
            dummy.updateMatrix();
            postMats.push(dummy.matrix.clone());
          }
        }
        // Tall bridge piers descending cleanly to riverbed / lakebed
        if (i % 4 === 0) {
          dummy.position.copy(basePos).addScaledVector(normal, -0.29);
          dummy.updateMatrix();
          pierMats.push(dummy.matrix.clone());
        }
      }
    }

    planetGroup.add(bedIM, sleepersIM, railIM);
    if (deckMats.length > 0) {
      const deckIM = new THREE.InstancedMesh(bridgeDeckGeo, bridgeDeckMat, deckMats.length);
      deckMats.forEach((m, idx) => deckIM.setMatrixAt(idx, m));
      planetGroup.add(deckIM);
    }
    if (guardRailMats.length > 0) {
      const grIM = new THREE.InstancedMesh(bridgeRailGeo, bridgeWoodMat, guardRailMats.length);
      guardRailMats.forEach((m, idx) => grIM.setMatrixAt(idx, m));
      planetGroup.add(grIM);
    }
    if (postMats.length > 0) {
      const poIM = new THREE.InstancedMesh(bridgePostGeo, bridgeWoodMat, postMats.length);
      postMats.forEach((m, idx) => poIM.setMatrixAt(idx, m));
      planetGroup.add(poIM);
    }
    if (pierMats.length > 0) {
      const piIM = new THREE.InstancedMesh(bridgePierGeo, bridgePierMat, pierMats.length);
      pierMats.forEach((m, idx) => piIM.setMatrixAt(idx, m));
      planetGroup.add(piIM);
    }

    // --- HELPER: orient group onto planet surface ---
    function placeOnSphere(obj: THREE.Object3D, dir: THREE.Vector3, radius: number, tangentHint?: THREE.Vector3) {
      const n = dir.clone().normalize();
      let t = tangentHint ? tangentHint.clone() : new THREE.Vector3(0, 1, 0);
      if (Math.abs(n.dot(t)) > 0.92) t = new THREE.Vector3(1, 0, 0);
      const b = new THREE.Vector3().crossVectors(t, n).normalize();
      t = new THREE.Vector3().crossVectors(n, b).normalize();
      const basis = new THREE.Matrix4().makeBasis(t, n, b);
      obj.position.copy(n.clone().multiplyScalar(radius));
      obj.quaternion.setFromRotationMatrix(basis);
    }

    function stdMat(color: number, roughness = 0.72, metalness = 0.04) {
      return new THREE.MeshStandardMaterial({ color, roughness, metalness, flatShading: false });
    }
    function glowMat(color: number, emissive = color, intensity = 1.6) {
      return new THREE.MeshStandardMaterial({
        color,
        emissive,
        emissiveIntensity: intensity,
        roughness: 0.28,
        flatShading: false,
      });
    }

    // --- INTERACTIVE RAYCAST TARGETS + LABELS ---
    const stationLights: THREE.PointLight[] = [];
    const registerStationLight = (parent: THREE.Object3D, color: number, intensity: number, dist: number, x = 0, y = 0.35, z = 0) => {
      const pl = new THREE.PointLight(color, intensity, dist, 1.6);
      pl.position.set(x, y, z);
      pl.visible = initialPreset.localLightsEnabled;
      parent.add(pl);
      stationLights.push(pl);
    };

    const stationAnchors: Record<StationId, THREE.Object3D> = {} as Record<StationId, THREE.Object3D>;
    const clickables: { mesh: THREE.Object3D; stationId: StationId }[] = [];
    const cyanCrystals: THREE.Mesh[] = [];
    const pinkCrystals: THREE.Mesh[] = [];
    let pumpArm: THREE.Group | null = null;
    const zSprites: THREE.Sprite[] = [];
    let lanternHillDir = new THREE.Vector3();

    function registerStation(group: THREE.Group, id: StationId) {
      stationAnchors[id] = group;
      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          child.userData.stationId = id;
          clickables.push({ mesh: child, stationId: id });
        }
      });
    }

    // --- BUILD ALL 9 STATIONS (alternating LEFT/RIGHT odd/even, far apart on solid land!) ---
    const chartTex = createChartTexture();
    const clockTex = createClockTexture();
    const zTex = createZTexture();
    const art1 = createGalleryArtTexture("NAVDEEP", "PORTRAIT", "#358f9b", "/me.png");
    const art2 = createGalleryArtTexture("NAVDEEP", "PROFILE", "#d46656", "/full.png");
    const art3 = createGalleryArtTexture("NEXT.JS", "RSC·SSR·PPR", "#698c4d");

    for (let si = 0; si < STATIONS.length; si++) {
      const st = STATIONS[si];
      const { tangent } = trackFrame(st.trackU);
      const pad = stationPads[si];
      const sideDir = pad.dir;
      const g = new THREE.Group();

      // Solid stone foundation plinth embedded firmly into terrain plateau (cleanly clear of rails!)
      const foundation = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.24, 0.62), stdMat(0x9a938b, 0.92));
      foundation.position.set(0, -0.1, 0);
      g.add(foundation);

      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.34), stdMat(0xb8b0a8, 0.9));
      slab.position.set(0, 0.04, pad.sideSign > 0 ? -0.44 : 0.44);
      g.add(slab);

      if (st.id === "home") {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.28), stdMat(0xd99257));
        wall.position.set(0, 0.21, 0);
        g.add(wall);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.2, 4), stdMat(0xc94a3b));
        roof.rotation.y = Math.PI / 4;
        roof.position.set(0, 0.48, 0);
        roof.scale.set(1.15, 1, 0.8);
        g.add(roof);
        for (const px of [-0.22, 0.22]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.05), stdMat(0x5d3b2d));
          post.position.set(px, 0.21, 0.16);
          g.add(post);
        }
        const sign = new THREE.Mesh(
          new THREE.BoxGeometry(0.44, 0.14, 0.03),
          new THREE.MeshBasicMaterial({ map: createSignTexture("Home Station") })
        );
        sign.position.set(0, 0.62, 0.04);
        g.add(sign);
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.06, 40, 28), glowMat(0xffe785, 0xffbd38, 2.2));
        lantern.position.set(0.22, 0.26, 0.22);
        g.add(lantern);
        registerStationLight(g, 0xffc85c, 1.35, 3.2, 0.22, 0.3, 0.22);
        const pole = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.03), stdMat(0x4b3b3c));
        pole.position.set(0.26, 0.48, -0.08);
        const flag = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.02), stdMat(0xf5e8c8));
        flag.position.set(0.34, 0.66, -0.08);
        g.add(pole, flag);
      } else if (st.id === "about") {
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.48), stdMat(0xf2e7d2));
        body.position.set(0, 0.18, 0);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.3, 4), stdMat(0xc95240));
        roof.rotation.y = Math.PI / 4;
        roof.position.set(0, 0.51, 0);
        const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.24, 0.11), stdMat(0x8c7f7c));
        chimney.position.set(0.15, 0.52, -0.1);
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.22, 0.03), stdMat(0x7c4c34));
        door.position.set(-0.08, 0.11, -0.245);
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.03), glowMat(0xffe785, 0xffca4d, 1.9));
        win.position.set(0.12, 0.19, -0.245);
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.03), stdMat(0x6e4736));
        beam.rotation.z = -0.68;
        beam.position.set(0.02, 0.18, 0.245);
        g.add(body, roof, chimney, door, win, beam);
        for (let zIdx = 0; zIdx < 3; zIdx++) {
          const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true }));
          sp.scale.set(0.16, 0.16, 1);
          sp.position.set(0.15, 0.72 + zIdx * 0.18, -0.1);
          g.add(sp);
          zSprites.push(sp);
        }
      } else if (st.id === "education") {
        const hall = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.44, 0.36), stdMat(0xba4c3e));
        hall.position.set(0, 0.22, 0);
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.72, 0.26), stdMat(0xa63f33));
        tower.position.set(0, 0.36, -0.02);
        const trim = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.4), stdMat(0xe6d8c3));
        trim.position.set(0, 0.46, 0);
        const clock = new THREE.Mesh(
          new THREE.CircleGeometry(0.1, 40),
          new THREE.MeshBasicMaterial({ map: clockTex })
        );
        clock.rotation.y = Math.PI;
        clock.position.set(0, 0.6, -0.155);
        g.add(hall, tower, trim, clock);
        for (const wx of [-0.19, 0, 0.19]) {
          const w = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.03), glowMat(0xffe98e, 0xffcc4d, 1.9));
          w.position.set(wx, 0.2, -0.185);
          g.add(w);
        }
        const field = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 40), stdMat(0x7ac358));
        field.position.set(0.68, 0.0, 0.12);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.012, 24, 48), stdMat(0xf5f5f5));
        ring.rotation.x = Math.PI / 2;
        ring.position.set(0.68, 0.035, 0.12);
        const pitch = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.05), stdMat(0xdfc493));
        pitch.position.set(0.68, 0.035, 0.12);
        g.add(field, ring, pitch);
      } else if (st.id === "experience") {
        const sub = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.28, 0.34), stdMat(0x2d959e));
        sub.position.set(-0.42, 0.14, 0.04);
        const pylon = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.62, 4), stdMat(0x3a4054));
        pylon.position.set(-0.62, 0.31, -0.02);
        const vault = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.36, 40), stdMat(0xc8c3bc, 0.5, 0.4));
        vault.position.set(-0.02, 0.18, 0.02);
        const vaultCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.14, 40), stdMat(0xd4a745, 0.45, 0.5));
        vaultCap.position.set(-0.02, 0.42, 0.02);
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.86, 0.34), stdMat(0xb6b5bd));
        tower.position.set(0.46, 0.43, -0.04);
        g.add(sub, pylon, vault, vaultCap, tower);
        for (let b = 0; b < 4; b++) {
          const band = new THREE.Mesh(
            new THREE.BoxGeometry(0.38, 0.06, 0.36),
            glowMat(0xffe785, 0xffcc4d, 1.8)
          );
          band.position.set(0.46, 0.24 + b * 0.16, -0.04);
          g.add(band);
        }
        const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.14), glowMat(0x8ff5cf, 0x4de0a8, 2.5));
        beacon.position.set(0.46, 0.92, -0.04);
        g.add(beacon);
        registerStationLight(g, 0x7ef7c9, 1.1, 3.4, 0.46, 0.98, -0.04);
      } else if (st.id === "projects") {
        const shed = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.34), stdMat(0xdfd7c7));
        shed.position.set(-0.28, 0.15, 0);
        const sRoof = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.2, 4), stdMat(0x4f5669));
        sRoof.rotation.y = Math.PI / 4;
        sRoof.position.set(-0.28, 0.4, 0);
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.03), glowMat(0xffe785, 0xffc847, 1.8));
        win.position.set(-0.28, 0.16, -0.175);
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(0.36, 0.24, 0.04),
          new THREE.MeshBasicMaterial({ map: chartTex })
        );
        board.position.set(0.16, 0.28, -0.04);
        const silo = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.54, 40), stdMat(0x2fa0aa));
        silo.position.set(0.56, 0.27, 0.08);
        const siloCap = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.14, 40), stdMat(0x4e5568));
        siloCap.position.set(0.56, 0.61, 0.08);
        const rigBase = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.06), stdMat(0x313444));
        rigBase.position.set(0.28, 0.14, 0.2);
        pumpArm = new THREE.Group();
        pumpArm.position.set(0.28, 0.28, 0.2);
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.045, 0.045), stdMat(0x3f4354));
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 0.06), stdMat(0x262936));
        head.position.set(-0.16, -0.02, 0);
        pumpArm.add(beam, head);
        g.add(shed, sRoof, win, board, silo, siloCap, rigBase, pumpArm);
      } else if (st.id === "skills") {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.36, 40), stdMat(0xd9ceb8));
        base.position.set(0, 0.18, 0);
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.3, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.56),
          stdMat(0x2d8d94, 0.45)
        );
        dome.position.set(0, 0.34, 0);
        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.04), glowMat(0xffe785, 0xffcc4d, 1.8));
        slit.position.set(0, 0.2, -0.28);
        g.add(base, dome, slit);
        for (let i = 0; i < 6; i++) {
          const cm = glowMat(0x4ef2e6, 0x1fc7bc, 1.15);
          const cr = new THREE.Mesh(
            facetJitter(new THREE.ConeGeometry(0.05 + (i % 2) * 0.022, 0.24 + i * 0.045, 6), 0.012, i),
            cm
          );
          cr.position.set(-0.44 + i * 0.055, 0.12, -0.16 + (i % 3) * 0.08);
          cr.rotation.set(-0.2 + i * 0.1, i * 0.6, 0.28 - i * 0.1);
          g.add(cr);
          cyanCrystals.push(cr);
        }
        for (let i = 0; i < 6; i++) {
          const pm = glowMat(0xf582c8, 0xd84fa6, 1.15);
          const cr = new THREE.Mesh(
            facetJitter(new THREE.ConeGeometry(0.048 + (i % 2) * 0.02, 0.22 + i * 0.042, 6), 0.012, i + 9),
            pm
          );
          cr.position.set(0.34 + i * 0.052, 0.12, -0.12 + (i % 3) * 0.08);
          cr.rotation.set(0.16 - i * 0.08, i * 0.5, -0.26 + i * 0.1);
          g.add(cr);
          pinkCrystals.push(cr);
        }
      } else if (st.id === "achievements") {
        const steps = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.42), stdMat(0xd6d1c9));
        steps.position.set(0, 0.04, 0);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.32, 0.28), stdMat(0xe8e1d6));
        wall.position.set(0, 0.22, 0.04);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.22, 4), stdMat(0xc94b3c));
        roof.rotation.y = Math.PI / 4;
        roof.position.set(0, 0.49, 0);
        const trophy = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 0.14, 40), glowMat(0xffd24d, 0xffb326, 2.0));
        trophy.position.set(0, 0.65, 0);
        g.add(steps, wall, roof, trophy);
        for (const cx of [-0.22, -0.075, 0.075, 0.22]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.32, 40), stdMat(0xf0ebe2));
          col.position.set(cx, 0.22, -0.14);
          g.add(col);
        }
        const court = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.28), stdMat(0xe5cc9a));
        court.position.set(0.58, 0.01, -0.06);
        const net = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.26), stdMat(0x2a3142));
        net.position.set(0.58, 0.1, -0.06);
        g.add(court, net);
      } else if (st.id === "gallery") {
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.42), stdMat(0xf1e8d8));
        body.position.set(0, 0.19, 0);
        for (let k = -1; k <= 1; k++) {
          const saw = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 4), stdMat(0xe3dac6));
          saw.rotation.y = Math.PI / 4;
          saw.position.set(k * 0.2, 0.44, 0);
          g.add(saw);
        }
        const skylight = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.03), glowMat(0xfff1a6, 0xffd75e, 1.9));
        skylight.position.set(0, 0.34, -0.215);
        const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.15, 0.03), new THREE.MeshBasicMaterial({ map: art1 }));
        f1.position.set(-0.18, 0.16, -0.215);
        const f2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.15, 0.03), new THREE.MeshBasicMaterial({ map: art2 }));
        f2.position.set(0.18, 0.16, -0.215);
        const f3 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.15, 0.16), new THREE.MeshBasicMaterial({ map: art3 }));
        f3.position.set(-0.315, 0.16, 0);
        g.add(body, skylight, f1, f2, f3);
      } else if (st.id === "contact") {
        lanternHillDir = sideDir.clone();
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.38), stdMat(0xf4ecdc));
        post.position.set(0, 0.17, 0);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.24, 4), stdMat(0xcb4b3e));
        roof.rotation.y = Math.PI / 4;
        roof.position.set(0, 0.46, 0);
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.03), stdMat(0x4b7ba5));
        door.position.set(0.1, 0.09, -0.195);
        const win = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.03), glowMat(0xffe785, 0xffcc4d, 1.9));
        win.position.set(-0.12, 0.18, -0.195);
        const mailbox = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.07), stdMat(0xe0483e));
        mailbox.position.set(0.24, 0.07, -0.22);
        const portal = new THREE.Mesh(
          new THREE.TorusGeometry(0.18, 0.035, 24, 40, Math.PI),
          glowMat(0x9cf7ff, 0x3ed9f5, 2.2)
        );
        portal.position.set(0.38, 0.04, 0);
        const board = new THREE.Mesh(
          new THREE.BoxGeometry(0.48, 0.2, 0.03),
          new THREE.MeshBasicMaterial({ map: createSignTexture("Leave a lantern", "Click to write one") })
        );
        board.position.set(-0.58, 0.28, -0.14);
        const bp1 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.3, 0.035), stdMat(0x6d4732));
        bp1.position.set(-0.76, 0.15, -0.14);
        const bp2 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.3, 0.035), stdMat(0x6d4732));
        bp2.position.set(-0.4, 0.15, -0.14);
        g.add(post, roof, door, win, mailbox, portal, board, bp1, bp2);
      }

      placeOnSphere(g, sideDir, surfaceRadius(sideDir), tangent);
      registerStation(g, st.id);
      planetGroup.add(g);
    }

    // --- LITTLE RED BIPLANE ---
    const planeGroup = new THREE.Group();
    const pBody = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.28), stdMat(0xe24d3d));
    const pWing = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.08), stdMat(0xf06e5c));
    pWing.position.set(0, 0.04, 0.03);
    const pTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.05), stdMat(0xf06e5c));
    pTail.position.set(0, 0.03, -0.12);
    planeGroup.add(pBody, pWing, pTail);
    planetGroup.add(planeGroup);
    let planeActiveT = -1;
    triggerPlaneRef.current = () => {
      planeActiveT = 0;
    };

    // --- SMOOTH HIGH-DETAIL FORESTS, BUSHES, FLOWERS, ROCKS & MOUNTAIN PEAKS (40 segs / smooth!) ---
    const rockGeos = [
      facetJitter(new THREE.DodecahedronGeometry(0.16, 4), 0.028, 11),
      facetJitter(new THREE.IcosahedronGeometry(0.13, 4), 0.022, 29),
      facetJitter(new THREE.OctahedronGeometry(0.18, 4), 0.03, 43),
    ];
    const peakGeo = facetJitter(new THREE.ConeGeometry(0.24, 0.48, 40), 0.032, 61);
    const snowCapGeo = facetJitter(new THREE.ConeGeometry(0.125, 0.2, 40), 0.014, 67);
    const rockMatD = stdMat(0x7c6f64, 0.9);
    const rockMatM = stdMat(0x948575, 0.88);
    const rockMatL = stdMat(0xaaa094, 0.86);
    const snowMat = stdMat(0xf0f4f9, 0.76);

    const trunkGeo = new THREE.CylinderGeometry(0.016, 0.032, 0.23, 40);
    const pineTier1 = facetJitter(new THREE.ConeGeometry(0.145, 0.2, 40), 0.012, 3);
    const pineTier2 = facetJitter(new THREE.ConeGeometry(0.115, 0.18, 40), 0.01, 7);
    const pineTier3 = facetJitter(new THREE.ConeGeometry(0.08, 0.15, 40), 0.009, 13);
    const crownGeo = facetJitter(new THREE.IcosahedronGeometry(0.125, 4), 0.016, 17);
    const bushGeo = facetJitter(new THREE.DodecahedronGeometry(0.072, 4), 0.01, 23);
    const flowerGeo = smoothSharedNormals(new THREE.IcosahedronGeometry(0.024, 4));

    const trunkMat = stdMat(0x76492e, 0.92);
    const pineMat1 = stdMat(0x28633d, 0.88);
    const pineMat2 = stdMat(0x33784a, 0.86);
    const pineMat3 = stdMat(0x418f58, 0.84);
    const leafMat1 = stdMat(0x569a3b, 0.84);
    const leafMat2 = stdMat(0x78b944, 0.82);
    const bushMat = stdMat(0x498137, 0.88);
    const flowerMats = [
      stdMat(0xffe785, 0.75),
      stdMat(0xf59ec4, 0.75),
      stdMat(0xf7efe0, 0.75),
    ];

    let seed = 4049;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 720; i++) {
      const z = rand() * 2 - 1;
      const a = rand() * Math.PI * 2;
      const rr = Math.sqrt(Math.max(0, 1 - z * z));
      const dVec = new THREE.Vector3(rr * Math.cos(a), z, rr * Math.sin(a));

      if (minTrackAngle(dVec) < 0.13 || minStationAngle(dVec) < 0.22) continue;

      const h = heightField(dVec.x, dVec.y, dVec.z);
      if (h < 0.068) continue; // Keep water & immediate beaches clean!
      const surfR = PLANET_R + 0.02 + h * 0.52;

      if (h > 0.44) {
        if (rand() > 0.34) {
          const mg = new THREE.Group();
          const s = 0.68 + rand() * 0.82;
          const peak = new THREE.Mesh(peakGeo, rand() > 0.45 ? rockMatD : rockMatM);
          peak.scale.set(s, s * (0.9 + rand() * 0.55), s * (0.85 + rand() * 0.32));
          peak.position.y = 0.13 * s;
          peak.rotation.y = rand() * Math.PI * 2;
          peak.castShadow = true;
          peak.receiveShadow = true;
          mg.add(peak);
          if (h > 0.58) {
            const cap = new THREE.Mesh(snowCapGeo, snowMat);
            cap.scale.set(s * 0.98, s * 0.95, s * 0.98);
            cap.position.y = 0.31 * s;
            cap.rotation.y = peak.rotation.y;
            cap.castShadow = true;
            mg.add(cap);
          }
          placeOnSphere(mg, dVec, surfR - 0.06);
          planetGroup.add(mg);
        }
        continue;
      }

      if (h < 0.095 || h > 0.36 || rand() < 0.15) {
        const rg = new THREE.Group();
        const count = rand() > 0.55 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          const s = (0.32 + rand() * 0.52) * (k === 1 ? 0.65 : 1);
          const geo = rockGeos[Math.floor(rand() * rockGeos.length)];
          const mat = rand() < 0.35 ? rockMatD : rand() < 0.72 ? rockMatM : rockMatL;
          const rm = new THREE.Mesh(geo, mat);
          rm.scale.set(s * (0.9 + rand() * 0.45), s * (0.5 + rand() * 0.4), s * (0.85 + rand() * 0.38));
          rm.position.set(k * 0.09, 0.02 * s, (rand() - 0.5) * 0.06);
          rm.rotation.set(rand() * 1.4, rand() * Math.PI * 2, rand() * 1.4);
          rm.castShadow = true;
          rm.receiveShadow = true;
          rg.add(rm);
        }
        placeOnSphere(rg, dVec, surfR - 0.02);
        planetGroup.add(rg);
        continue;
      }

      const s = 0.55 + rand() * 0.68;
      const tGroup = new THREE.Group();
      const roll = rand();
      if (roll < 0.4) {
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.scale.set(s, s, s);
        trunk.position.y = 0.095 * s;
        const t1 = new THREE.Mesh(pineTier1, pineMat1);
        t1.scale.set(s, s, s);
        t1.position.y = 0.22 * s;
        t1.rotation.y = rand() * Math.PI;
        const t2 = new THREE.Mesh(pineTier2, pineMat2);
        t2.scale.set(s, s, s);
        t2.position.y = 0.33 * s;
        t2.rotation.y = rand() * Math.PI;
        const t3 = new THREE.Mesh(pineTier3, pineMat3);
        t3.scale.set(s, s, s);
        t3.position.y = 0.43 * s;
        t3.rotation.y = rand() * Math.PI;
        [trunk, t1, t2, t3].forEach((m) => {
          m.castShadow = true;
          m.receiveShadow = true;
          tGroup.add(m);
        });
      } else if (roll < 0.74) {
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.scale.set(s * 1.05, s, s * 1.05);
        trunk.position.y = 0.1 * s;
        trunk.castShadow = true;
        tGroup.add(trunk);
        const puffOffsets: [number, number, number, number][] = [
          [0, 0.27, 0, 1.0],
          [0.078, 0.23, 0.036, 0.72],
          [-0.07, 0.24, -0.04, 0.76],
        ];
        for (let p = 0; p < puffOffsets.length; p++) {
          const [ox, oy, oz, ps] = puffOffsets[p];
          const cm = new THREE.Mesh(crownGeo, p === 0 ? leafMat2 : leafMat1);
          cm.position.set(ox * s, oy * s, oz * s);
          cm.scale.set(s * ps, s * ps * 0.88, s * ps);
          cm.rotation.set(rand() * 2, rand() * 2, rand() * 2);
          cm.castShadow = true;
          cm.receiveShadow = true;
          tGroup.add(cm);
        }
      } else if (roll < 0.9) {
        for (let b = 0; b < 2; b++) {
          const bm = new THREE.Mesh(bushGeo, b === 0 ? bushMat : leafMat1);
          bm.scale.set(s * (0.85 + b * 0.18), s * 0.68, s * (0.85 + b * 0.1));
          bm.position.set(b * 0.056 * s, 0.03 * s, (b - 0.5) * 0.038 * s);
          bm.rotation.set(rand(), rand() * 3, rand());
          bm.castShadow = true;
          tGroup.add(bm);
        }
      } else {
        for (let f = 0; f < 3; f++) {
          const fm = new THREE.Mesh(flowerGeo, flowerMats[(i + f) % flowerMats.length]);
          fm.position.set((rand() - 0.5) * 0.11, 0.024, (rand() - 0.5) * 0.11);
          tGroup.add(fm);
        }
      }
      placeOnSphere(tGroup, dVec, surfR - 0.02);
      planetGroup.add(tGroup);
    }

    // --- COHESIVE SMOOTH MULTI-PUFF CLOUDS ---
    const clouds: { group: THREE.Group; baseAngle: number; elev: number; radius: number; speed: number }[] = [];
    const cloudPuffGeo = facetJitter(new THREE.IcosahedronGeometry(0.2, 5), 0.018, 91);
    const cloudBaseMat = new THREE.MeshStandardMaterial({
      color: 0xf1f3f8,
      roughness: 0.92,
      flatShading: false,
      transparent: true,
      opacity: 0.94,
    });
    for (let i = 0; i < 10; i++) {
      const cg = new THREE.Group();
      const s = 0.8 + (i % 3) * 0.24;
      const mat = cloudBaseMat.clone();
      const puffs: [number, number, number, number, number][] = [
        [0, 0, 0, 1.15, 0.78],
        [-0.2, -0.04, 0.04, 0.82, 0.62],
        [0.21, -0.03, -0.03, 0.88, 0.64],
        [0.05, 0.1, 0.02, 0.72, 0.56],
      ];
      for (const [px, py, pz, sx, sy] of puffs) {
        const pm = new THREE.Mesh(cloudPuffGeo, mat);
        pm.position.set(px * s, py * s, pz * s);
        pm.scale.set(sx * s, sy * s, sx * 0.85 * s);
        pm.rotation.set(rand() * 2, rand() * 2, rand() * 2);
        cg.add(pm);
      }
      const baseAngle = (i / 10) * Math.PI * 2;
      const elev = Math.sin(i * 2.2) * 0.74;
      const radius = PLANET_R + 2.75 + (i % 3) * 0.42;
      planetGroup.add(cg);
      clouds.push({ group: cg, baseAngle, elev, radius, speed: 0.036 + (i % 3) * 0.01 });
    }

    // --- FLOATING SKY LANTERNS ON LANTERN HILL ---
    interface SkyLantern {
      mesh: THREE.Mesh;
      baseDir: THREE.Vector3;
      offset: number;
      speed: number;
      phase: number;
    }
    const lanterns: SkyLantern[] = [];
    const lanternGeo = new THREE.CylinderGeometry(0.055, 0.048, 0.11, 40);
    const lanternMat = glowMat(0xffefb0, 0xffbe38, 2.4);

    function spawnLantern(extra = false) {
      const m = new THREE.Mesh(lanternGeo, lanternMat);
      const jitter = new THREE.Vector3(
        (Math.random() - 0.5) * 0.32,
        (Math.random() - 0.5) * 0.25,
        (Math.random() - 0.5) * 0.32
      );
      const baseDir = lanternHillDir.clone().add(jitter).normalize();
      planetGroup.add(m);
      lanterns.push({
        mesh: m,
        baseDir,
        offset: extra ? 0.1 : Math.random() * 1.1,
        speed: 0.16 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
      });
    }
    for (let i = 0; i < 18; i++) spawnLantern(false);
    triggerLanternRef.current = () => {
      for (let i = 0; i < 4; i++) spawnLantern(true);
    };

    // --- ARTICULATED LOW-POLY STEAM TRAIN ---
    const trainGroup = new THREE.Group();
    const locoGroup = new THREE.Group();
    const cargoGroup = new THREE.Group();
    const coachGroup = new THREE.Group();

    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), stdMat(0xdc503a));
    cab.position.set(-0.08, 0.21, 0);
    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.28), stdMat(0x2d3448));
    cabRoof.position.set(-0.08, 0.35, 0);
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 40), stdMat(0xe65f44));
    boiler.rotation.z = Math.PI / 2;
    boiler.position.set(0.16, 0.19, 0);
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.03, 0.15, 40), stdMat(0x2e3447));
    chimney.position.set(0.24, 0.32, 0);
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.045, 0.06, 40), stdMat(0xe0ad4a, 0.4, 0.6));
    dome.position.set(0.12, 0.29, 0);
    const locoChassis = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.055, 0.26), stdMat(0x3a2f3e));
    locoChassis.position.set(0.04, 0.08, 0);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.04, 40, 28), glowMat(0xfff0a3, 0xffd252, 2.5));
    lamp.position.set(0.32, 0.2, 0);
    locoGroup.add(cab, cabRoof, boiler, chimney, dome, locoChassis, lamp);

    const cargoBody = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.24), stdMat(0xc5884d));
    cargoBody.position.set(0, 0.15, 0);
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.13), stdMat(0xdca96c));
    crate.position.set(-0.03, 0.23, 0.01);
    const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.09), stdMat(0xb67e46));
    crate2.position.set(0.08, 0.22, -0.02);
    const cargoChassis = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.045, 0.26), stdMat(0x5e3b2e));
    cargoChassis.position.set(0, 0.08, 0);
    cargoGroup.add(cargoBody, crate, crate2, cargoChassis);

    const coachBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.17, 0.25), stdMat(0x2da6a2));
    coachBody.position.set(0, 0.18, 0);
    const coachRoof = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.28), stdMat(0x3a4156));
    coachRoof.position.set(0, 0.29, 0);
    const coachChassis = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 0.27), stdMat(0xab3d45));
    coachChassis.position.set(0, 0.08, 0);
    coachGroup.add(coachBody, coachRoof, coachChassis);
    for (const side of [-1, 1]) {
      for (const wx of [-0.11, 0, 0.11]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.07, 0.02), glowMat(0xffe88a, 0xffd252, 2.0));
        w.position.set(wx, 0.19, side * 0.128);
        coachGroup.add(w);
      }
    }

    const wheelGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.03, 40);
    const wheelMat = stdMat(0x2c3040, 0.5, 0.6);
    function addWheels(grp: THREE.Group, xs: number[]) {
      for (const x of xs) {
        for (const z of [-0.135, 0.135]) {
          const wh = new THREE.Mesh(wheelGeo, wheelMat);
          wh.rotation.x = Math.PI / 2;
          wh.position.set(x, 0.05, z);
          grp.add(wh);
        }
      }
    }
    addWheels(locoGroup, [-0.12, 0.08, 0.24]);
    addWheels(cargoGroup, [-0.1, 0.1]);
    addWheels(coachGroup, [-0.12, 0.12]);

    [locoGroup, cargoGroup, coachGroup].forEach((grp) => {
      grp.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
    });

    trainGroup.add(locoGroup, cargoGroup, coachGroup);
    planetGroup.add(trainGroup);

    // --- VELOCITY-BASED SMOKE PARTICLE SYSTEM (emits at chimney, trails dynamically behind curving train!) ---
    interface SmokeParticle {
      mesh: THREE.Mesh;
      age: number;
      maxAge: number;
      vel: THREE.Vector3;
      baseScale: number;
      active: boolean;
    }
    const smokeGeo = facetJitter(new THREE.IcosahedronGeometry(0.085, 5), 0.012, 51);
    const smokePool: SmokeParticle[] = [];
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(
        smokeGeo,
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0xf3eff7 : 0xd4ccdc,
          transparent: true,
          opacity: 0,
          roughness: 0.96,
          flatShading: false,
          depthWrite: false,
        })
      );
      m.visible = false;
      planetGroup.add(m);
      smokePool.push({
        mesh: m,
        age: 0,
        maxAge: 1.5,
        vel: new THREE.Vector3(),
        baseScale: 0.6,
        active: false,
      });
    }
    let smokeAccum = 0;
    let smokeCursor = 0;
    const chimneyWorldTmp = new THREE.Vector3();

    function spawnSmoke(trainSpeed: number, locoTan: THREE.Vector3, locoUp: THREE.Vector3) {
      const sp = smokePool[smokeCursor % smokePool.length];
      smokeCursor++;
      chimney.getWorldPosition(chimneyWorldTmp);
      planetGroup.worldToLocal(chimneyWorldTmp);
      sp.mesh.position.copy(chimneyWorldTmp).addScaledVector(locoUp, 0.08);
      sp.age = 0;
      const speedNorm = Math.min(1, trainSpeed / 0.14);
      sp.maxAge = 1.15 + speedNorm * 0.75 + Math.random() * 0.2;
      sp.baseScale = 0.42 + speedNorm * 0.45;
      // Vertical buoyancy + backward velocity-driven trailing drift!
      const lateralJitter = (Math.random() - 0.5) * 0.12;
      const perp = new THREE.Vector3().crossVectors(locoTan, locoUp).normalize();
      sp.vel
        .copy(locoUp)
        .multiplyScalar(0.45 + speedNorm * 0.32)
        .addScaledVector(locoTan, -(0.08 + speedNorm * 1.15))
        .addScaledVector(perp, lateralJitter);
      sp.active = true;
      sp.mesh.visible = true;
    }

    function positionCar(grp: THREE.Group, u: number) {
      const n = trackDir(u);
      const { tangent, normal, binormal } = trackFrame(u);
      const basis = new THREE.Matrix4().makeBasis(tangent, normal, binormal);
      grp.position.copy(n.clone().multiplyScalar(trackRadius(u) + 0.07));
      grp.quaternion.setFromRotationMatrix(basis);
    }

    // --- INTERACTION ---
    let isDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let prevPointer = { x: 0, y: 0 };
    let orbitYaw = 0.65;
    let orbitPitch = 0.3;
    let overviewDist = 15.6;
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      prevPointer = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevPointer.x;
      const dy = e.clientY - prevPointer.y;
      prevPointer = { x: e.clientX, y: e.clientY };
      orbitYaw -= dx * 0.0065;
      orbitPitch = Math.max(-1.1, Math.min(1.15, orbitPitch + dy * 0.0065));
    };
    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNDC, camera);
        const hits = raycaster.intersectObjects(
          clickables.map((c) => c.mesh),
          false
        );
        if (hits.length > 0) {
          const stId = hits[0].object.userData.stationId as StationId | undefined;
          if (stId) onSelectStation(stId);
        }
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (stateRef.current.mode === "overview" || stateRef.current.mode === "hero") {
        overviewDist = Math.max(9.5, Math.min(21.0, overviewDist + e.deltaY * 0.006));
      }
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // --- ADAPTIVE QUALITY SWITCHER (live, zero rebuild, zero hitch!) ---
    let avgFps = 60;
    let elapsed = 0;
    const frameTimes = new Float32Array(45);
    let ftIdx = 0;
    let ftCount = 0;
    let highFpsStreak = 0;
    let lowFpsStreak = 0;
    let lastTierChangeAt = 0;
    let fpsReportAccum = 0;

    const applyQualityTier = (nextTier: QualityTier) => {
      if (nextTier === activeTier) return;
      activeTier = nextTier;
      const p = QUALITY_PRESETS[nextTier];

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, p.pixelRatioCap));
      const curW = container.clientWidth || window.innerWidth;
      const curH = container.clientHeight || window.innerHeight;
      renderer.setSize(curW, curH, false);

      renderer.shadowMap.enabled = p.shadowsEnabled;
      sun.castShadow = p.shadowsEnabled;
      if (p.shadowsEnabled && sun.shadow.mapSize.x !== p.shadowMapSize) {
        sun.shadow.map?.dispose();
        sun.shadow.map = null;
        sun.shadow.mapSize.set(p.shadowMapSize, p.shadowMapSize);
      }

      for (const pl of stationLights) {
        pl.visible = p.localLightsEnabled;
      }

      starMat.opacity = 0.24 * p.starOpacityBoost;
      // Clear stale samples from the previous tier so shader/shadow realloc frames don't trip Auto
      ftIdx = 0;
      ftCount = 0;
      highFpsStreak = 0;
      lowFpsStreak = 0;
      lastTierChangeAt = elapsed;
      onQualityTierChange?.(activeTier, Math.round(avgFps));
    };
    applyTierRef.current = applyQualityTier;

    // --- ANIMATION LOOP (STRICT FORWARD-ONLY TRAIN + LIVE FPS GOVERNOR!) ---
    let trainU = 0;
    let trainVel = 0; // tracks live forward velocity (units of u / sec)
    let targetU = 0;
    let lastMoving = false;
    let rafId = 0;
    let labelTick = 0;
    let lastTime = performance.now();

    const camPosGoal = new THREE.Vector3();
    const lookGoal = new THREE.Vector3();
    const currentLook = new THREE.Vector3(0, 0, 0);
    const projVec = new THREE.Vector3();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const now = performance.now();
      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(0.05, rawDt);
      lastTime = now;
      elapsed += dt;
      const t = elapsed;

      if (rawDt > 0.001 && rawDt < 0.12) {
        frameTimes[ftIdx] = rawDt;
        ftIdx = (ftIdx + 1) % frameTimes.length;
        if (ftCount < frameTimes.length) ftCount++;
        let sum = 0;
        for (let k = 0; k < ftCount; k++) sum += frameTimes[k];
        avgFps = ftCount / Math.max(0.001, sum);

        fpsReportAccum += rawDt;
        if (fpsReportAccum >= 1.0) {
          fpsReportAccum = 0;
          onQualityTierChange?.(activeTier, Math.round(avgFps));
        }

        if (
          stateRef.current.qualityPref === "auto" &&
          elapsed > 4.0 &&
          elapsed - lastTierChangeAt > 6.0 &&
          ftCount >= 35
        ) {
          const canRecoverToStandard =
            activeTier === "eco" &&
            !hwCap.isLowEndDevice &&
            avgFps >= 52;
          const canUpgradeToUltra =
            activeTier === "standard" &&
            !hwCap.isLowEndDevice &&
            !hwCap.prefersReducedMotion &&
            avgFps >= (hwCap.isStrongDevice ? 54 : 58);

          if (canRecoverToStandard) {
            highFpsStreak += rawDt;
            lowFpsStreak = 0;
            if (highFpsStreak >= 3.0) {
              applyQualityTier("standard");
            }
          } else if (canUpgradeToUltra) {
            highFpsStreak += rawDt;
            lowFpsStreak = 0;
            if (highFpsStreak >= 2.5) {
              applyQualityTier("ultra");
            }
          } else if (activeTier === "ultra" && avgFps < 46) {
            lowFpsStreak += rawDt;
            highFpsStreak = 0;
            if (lowFpsStreak >= 2.0) {
              applyQualityTier("standard");
            }
          } else if (activeTier === "standard" && avgFps < 34) {
            lowFpsStreak += rawDt;
            highFpsStreak = 0;
            if (lowFpsStreak >= 2.5) {
              applyQualityTier("eco");
            }
          } else {
            highFpsStreak = Math.max(0, highFpsStreak - rawDt * 0.5);
            lowFpsStreak = Math.max(0, lowFpsStreak - rawDt * 0.5);
          }
        }
      }

      const { mode: curMode, activeId: curId, activeSkillColor: curSkill } = stateRef.current;
      const activeIdx = STATIONS.findIndex((s) => s.id === curId);
      const activeStation = STATIONS[activeIdx >= 0 ? activeIdx : 0];
      const activePad = stationPads[activeIdx >= 0 ? activeIdx : 0];
      targetU = activeStation.trackU;

      // STRICT FORWARD-ONLY DISTANCE [0..1) — TRAIN NEVER MOVES BACKWARD!
      const forwardDist = (targetU - trainU + 1) % 1;
      const isMoving = forwardDist > 0.0018 && forwardDist < 0.9982;

      if (isMoving !== lastMoving) {
        lastMoving = isMoving;
        onMovingChange?.(isMoving);
      }

      if (isMoving) {
        // Smooth acceleration & gentle braking approaching the station
        const desiredSpeed = Math.min(0.14, Math.max(0.018, forwardDist * 1.35));
        trainVel += (desiredSpeed - trainVel) * Math.min(1, dt * 4.5);
        const step = Math.min(forwardDist, trainVel * dt);
        trainU = (trainU + step) % 1;
      } else {
        trainVel *= Math.max(0, 1 - dt * 8.0);
        if (trainVel < 0.001) trainVel = 0;
        trainU = targetU;
      }

      positionCar(locoGroup, trainU);
      positionCar(cargoGroup, (trainU - 0.012 + 1) % 1);
      positionCar(coachGroup, (trainU - 0.023 + 1) % 1);

      // Update velocity-based smoke emission & particle physics (scaled by active quality tier!)
      const activePreset = QUALITY_PRESETS[activeTier];
      const speedNorm = Math.min(1, trainVel / 0.14);
      const emitRate = (2.4 + speedNorm * 14.0) * activePreset.smokeEmitScale;
      smokeAccum += dt * emitRate;
      const locoUp = locoGroup.position.clone().normalize();
      const { tangent: locoTan } = trackFrame(trainU);
      while (smokeAccum >= 1) {
        smokeAccum -= 1;
        spawnSmoke(trainVel, locoTan, locoUp);
      }
      for (const sp of smokePool) {
        if (!sp.active) continue;
        sp.age += dt;
        if (sp.age >= sp.maxAge) {
          sp.active = false;
          sp.mesh.visible = false;
          continue;
        }
        const life = sp.age / sp.maxAge;
        sp.mesh.position.addScaledVector(sp.vel, dt);
        // Gentle air drag on backward trail
        sp.vel.multiplyScalar(Math.max(0, 1 - dt * 0.45));
        const sc = sp.baseScale * (0.7 + life * 1.9);
        sp.mesh.scale.setScalar(sc);
        const mat = sp.mesh.material as THREE.MeshStandardMaterial;
        mat.opacity = Math.sin((1 - life) * Math.PI * 0.5) * (0.52 + speedNorm * 0.3);
      }

      // Orbit clouds
      for (const c of clouds) {
        const a = c.baseAngle + t * c.speed;
        c.group.position.set(
          Math.cos(c.elev) * Math.cos(a) * c.radius,
          Math.sin(c.elev) * c.radius + Math.sin(t * 0.7 + c.baseAngle) * 0.08,
          Math.cos(c.elev) * Math.sin(a) * c.radius
        );
        c.group.lookAt(0, 0, 0);
        const camDist = c.group.position.distanceTo(camera.position);
        const firstMesh = c.group.children[0] as THREE.Mesh | undefined;
        const mat = firstMesh?.material as THREE.MeshStandardMaterial | undefined;
        if (mat) {
          if (camDist < 3.6) {
            mat.opacity = Math.max(0, (camDist - 2.0) / 1.6) * 0.9;
            c.group.visible = mat.opacity > 0.04;
          } else {
            mat.opacity = 0.94;
            c.group.visible = true;
          }
        }
      }

      for (const l of lanterns) {
        l.offset = (l.offset + dt * l.speed) % 1.35;
        const r = PLANET_R + 0.45 + l.offset * 1.35;
        const sway = Math.sin(t * 1.5 + l.phase) * 0.06;
        l.mesh.position.copy(l.baseDir).multiplyScalar(r);
        l.mesh.position.x += sway;
        l.mesh.position.z -= sway * 0.5;
        l.mesh.lookAt(l.mesh.position.clone().multiplyScalar(1.2));
      }

      if (pumpArm) {
        pumpArm.rotation.z = Math.sin(t * 2.1) * 0.28;
      }

      for (let i = 0; i < zSprites.length; i++) {
        const zp = (t * 0.5 + i * 0.33) % 1;
        zSprites[i].position.y = 0.68 + zp * 0.55;
        zSprites[i].position.x = 0.14 + Math.sin(t * 1.4 + i) * 0.05;
        zSprites[i].material.opacity = Math.sin(zp * Math.PI);
      }

      cyanCrystals.forEach((cr, i) => {
        const active = curSkill === "cyan";
        const mat = cr.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = active ? 2.6 + Math.sin(t * 4 + i) * 0.5 : 0.9;
        cr.scale.setScalar(active ? 1.22 : 1.0);
      });
      pinkCrystals.forEach((cr, i) => {
        const active = curSkill === "pink";
        const mat = cr.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = active ? 2.6 + Math.sin(t * 4 + i) * 0.5 : 0.9;
        cr.scale.setScalar(active ? 1.22 : 1.0);
      });

      if (planeActiveT >= 0) {
        planeActiveT += dt * 0.25;
        if (planeActiveT > 1) planeActiveT = -1;
      }
      const pU = planeActiveT >= 0 ? (STATIONS[8].trackU + planeActiveT) % 1 : STATIONS[8].trackU - 0.01;
      const pDir = trackDir(pU);
      const pFrame = trackFrame(pU);
      const pRad = planeActiveT >= 0 ? PLANET_R + 0.88 + Math.sin(planeActiveT * Math.PI) * 0.9 : PLANET_R + 0.52;
      planeGroup.position.copy(pDir.clone().multiplyScalar(pRad)).addScaledVector(pFrame.binormal, activePad.sideSign * 0.32);
      planeGroup.quaternion.setFromRotationMatrix(
        new THREE.Matrix4().makeBasis(pFrame.binormal, pFrame.normal, pFrame.tangent)
      );

      if (curMode === "hero" && !isDragging) {
        orbitYaw += dt * 0.085;
      }

      if (curMode === "hero") {
        camPosGoal.set(
          Math.cos(orbitPitch) * Math.sin(orbitYaw) * overviewDist,
          Math.sin(orbitPitch) * overviewDist,
          Math.cos(orbitPitch) * Math.cos(orbitYaw) * overviewDist
        );
        lookGoal.set(0, 0, 0);
      } else if (curMode === "overview") {
        camPosGoal.set(
          Math.cos(orbitPitch) * Math.sin(orbitYaw) * (overviewDist * 1.06),
          Math.sin(orbitPitch) * (overviewDist * 1.06),
          Math.cos(orbitPitch) * Math.cos(orbitYaw) * (overviewDist * 1.06)
        );
        lookGoal.set(1.15, 0, 0);
      } else {
        // Dynamically frame the odd/even side of the track behind the moving train!
        const { tangent, normal, binormal } = trackFrame(trainU);
        const tR = trackRadius(trainU);
        const sSign = activePad.sideSign;
        const targetPos = trackDir(trainU)
          .multiplyScalar(tR + 0.24)
          .addScaledVector(binormal, sSign * 0.22);
        camPosGoal
          .copy(targetPos)
          .addScaledVector(tangent, -2.55)
          .addScaledVector(normal, 1.48)
          .addScaledVector(binormal, -sSign * 0.65);
        lookGoal
          .copy(targetPos)
          .addScaledVector(tangent, 0.54)
          .addScaledVector(normal, 0.16)
          .addScaledVector(binormal, sSign * 0.58);
      }

      camera.position.lerp(camPosGoal, curMode === "station" ? 0.065 : 0.08);
      currentLook.lerp(lookGoal, curMode === "station" ? 0.08 : 0.09);
      camera.lookAt(currentLook);
      camera.up.lerp(
        curMode === "station" ? trackDir(trainU) : new THREE.Vector3(0, 1, 0),
        0.08
      );

      stars.rotation.y += dt * 0.006;

      // Subtle living water sheen pulse on Enhanced tier (zero cost on Default / Smooth)
      if (QUALITY_PRESETS[activeTier].waterShimmerEnabled) {
        oceanMat.roughness = 0.4 + Math.sin(t * 1.4) * 0.05;
      } else {
        oceanMat.roughness = 0.44;
      }

      renderer.render(scene, camera);

      labelTick++;
      if (labelTick % 4 === 0 && (curMode === "hero" || curMode === "overview")) {
        const w = renderer.domElement.clientWidth;
        const h = renderer.domElement.clientHeight;
        const camDir = camera.position.clone().normalize();
        const nextLabels: LabelPos[] = STATIONS.map((st) => {
          const anchor = stationAnchors[st.id];
          if (!anchor) return { id: st.id, text: st.title, x: 0, y: 0, visible: false };
          anchor.getWorldPosition(projVec);
          const normalDir = projVec.clone().normalize();
          const facing = normalDir.dot(camDir) > 0.12;
          projVec.multiplyScalar(1.09).project(camera);
          return {
            id: st.id,
            text: st.labelBadges[0] || st.title,
            x: (projVec.x * 0.5 + 0.5) * w,
            y: (-projVec.y * 0.5 + 0.5) * h,
            visible: facing && projVec.z < 1,
          };
        });
        setLabels(nextLabels);
      }
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      applyTierRef.current = null;
    };
  }, [onSelectStation, onMovingChange, onQualityTierChange]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div
        ref={containerRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {(mode === "hero" || mode === "overview") && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {labels.map(
            (lbl) =>
              lbl.visible && (
                <button
                  key={lbl.id}
                  type="button"
                  onClick={() => onSelectStation(lbl.id)}
                  style={{ left: `${lbl.x}px`, top: `${lbl.y}px` }}
                  className="world-label pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-[10.5px] font-semibold tracking-wide text-[#f3e6c8]"
                >
                  {lbl.text}
                </button>
              )
          )}
        </div>
      )}
    </div>
  );
}
