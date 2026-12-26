import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { company } from "@/data/company";
import { getLocalized } from "@/lib/visibility";
import { useLang } from "@/i18n";
import {
  CONTEXT_POLYGONS,
  EUROPE_POLYGONS,
  POLAND_POLYGONS,
} from "./europeGeoData";

const DEG = Math.PI / 180;
const EARTH_RADIUS_KM = 6371;

// Exact registered company location: Gorzno, Poland
const HQ = {
  lat: 51.85,
  lng: 21.65,
};

// Default view centered nicely on Poland & Europe in the optical sweet spot
const DEFAULT_CENTER = {
  lng: 12.5,
  lat: 51.2,
};

// Clamped interactive orbit range so Europe always stays gracefully in frame
const ORBIT_LIMITS = {
  minLng: -18,
  maxLng: 44,
  minLat: 26,
  maxLat: 68,
};

// Balanced regional European corridors (approximate great-circle directions — no unverified offices/plants)
const REGIONS = [
  {
    id: "uk",
    lat: 53.0,
    lng: -1.6,
    label: { en: "United Kingdom", pl: "Wielka Brytania" },
  },
  {
    id: "iberia",
    lat: 40.42,
    lng: -3.7,
    label: { en: "Iberian Peninsula", pl: "Półwysep Iberyjski" },
  },
  {
    id: "italy",
    lat: 45.46,
    lng: 9.19,
    label: { en: "Northern Italy", pl: "Północne Włochy" },
  },
  {
    id: "nordics",
    lat: 60.4,
    lng: 17.2,
    label: { en: "Nordics", pl: "Skandynawia" },
  },
  {
    id: "se-europe",
    lat: 44.43,
    lng: 26.1,
    label: { en: "South-East Europe", pl: "Europa Pd.-Wsch." },
  },
];

// Great-circle distance in km (haversine)
function haversineKm(lat1, lng1, lat2, lng2) {
  const dLat = (lat2 - lat1) * DEG;
  const dLng = (lng2 - lng1) * DEG;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * DEG) * Math.cos(lat2 * DEG) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

// Convert flat [lon, lat, ...] ring to precomputed unit sphere coordinates (Float32Array for speed)
function precomputeRing(flat) {
  const n = flat.length / 2;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const lon = flat[i * 2] * DEG;
    const lat = flat[i * 2 + 1] * DEG;
    const cl = Math.cos(lat);
    arr[i * 3] = cl * Math.sin(lon);
    arr[i * 3 + 1] = Math.sin(lat);
    arr[i * 3 + 2] = cl * Math.cos(lon);
  }
  return arr;
}

const PRECOMP_POLAND = POLAND_POLYGONS.map(precomputeRing);
const PRECOMP_EUROPE = EUROPE_POLYGONS.map(precomputeRing);
const PRECOMP_CONTEXT = CONTEXT_POLYGONS.map(precomputeRing);

function latLngToUnit(latDeg, lngDeg) {
  const lat = latDeg * DEG;
  const lon = lngDeg * DEG;
  const cl = Math.cos(lat);
  return [cl * Math.sin(lon), Math.sin(lat), cl * Math.cos(lon)];
}

function buildRangeRing(centerLat, centerLng, distanceKm, steps = 72) {
  const ang = distanceKm / EARTH_RADIUS_KM;
  const lat1 = centerLat * DEG;
  const lon1 = centerLng * DEG;
  const sinLat1 = Math.sin(lat1);
  const cosLat1 = Math.cos(lat1);
  const sinAng = Math.sin(ang);
  const cosAng = Math.cos(ang);
  const arr = new Float32Array((steps + 1) * 3);
  for (let i = 0; i <= steps; i++) {
    const brg = (i / steps) * Math.PI * 2;
    const lat2 = Math.asin(sinLat1 * cosAng + cosLat1 * sinAng * Math.cos(brg));
    const lon2 =
      lon1 +
      Math.atan2(
        Math.sin(brg) * sinAng * cosLat1,
        cosAng - sinLat1 * Math.sin(lat2),
      );
    const cl = Math.cos(lat2);
    arr[i * 3] = cl * Math.sin(lon2);
    arr[i * 3 + 1] = Math.sin(lat2);
    arr[i * 3 + 2] = cl * Math.cos(lon2);
  }
  return arr;
}

function buildArc(lat1, lng1, lat2, lng2, liftFactor = 0.34, steps = 32) {
  const a = latLngToUnit(lat1, lng1);
  const b = latLngToUnit(lat2, lng2);
  const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  const sinO = Math.sin(omega);
  const lift = Math.min(0.14, omega * liftFactor + 0.015);
  const arr = new Float32Array((steps + 1) * 3);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let x, y, z;
    if (sinO < 1e-4) {
      x = a[0] * (1 - t) + b[0] * t;
      y = a[1] * (1 - t) + b[1] * t;
      z = a[2] * (1 - t) + b[2] * t;
    } else {
      const k1 = Math.sin((1 - t) * omega) / sinO;
      const k2 = Math.sin(t * omega) / sinO;
      x = a[0] * k1 + b[0] * k2;
      y = a[1] * k1 + b[1] * k2;
      z = a[2] * k1 + b[2] * k2;
    }
    const r = 1 + Math.sin(t * Math.PI) * lift;
    arr[i * 3] = x * r;
    arr[i * 3 + 1] = y * r;
    arr[i * 3 + 2] = z * r;
  }
  return { pts: arr, count: steps + 1 };
}

function ringPointAt(arr, index) {
  return [arr[index * 3], arr[index * 3 + 1], arr[index * 3 + 2]];
}

const HQ_UNIT = latLngToUnit(HQ.lat, HQ.lng);
const RANGE_500 = buildRangeRing(HQ.lat, HQ.lng, 500, 72);
const RANGE_1000 = buildRangeRing(HQ.lat, HQ.lng, 1000, 96);
// Place the 1,000 km pill cleanly at ~40° NE (open space between Nordics pin and Gorzno callout)
const RANGE_1000_LABEL = ringPointAt(buildRangeRing(HQ.lat, HQ.lng, 1000, 72), 8);

const ENRICHED_REGIONS = REGIONS.map((region, index) => ({
  ...region,
  unit: latLngToUnit(region.lat, region.lng),
  distanceKm:
    Math.round(haversineKm(HQ.lat, HQ.lng, region.lat, region.lng) / 10) * 10,
  arc: buildArc(HQ.lat, HQ.lng, region.lat, region.lng, 0.34, 30),
  phaseOffset: (index * 0.19) % 1,
  speed: 0.2 + (index % 3) * 0.03,
}));

// Precompute graticule lines every 15° (capped at ±75° to avoid noisy pole convergence)
const GRATICULE_LINES = [];
for (let lat = -60; lat <= 75; lat += 15) {
  const arr = [];
  for (let lon = -180; lon <= 180; lon += 6) {
    arr.push(...latLngToUnit(lat, lon));
  }
  GRATICULE_LINES.push(new Float32Array(arr));
}
for (let lon = -180; lon < 180; lon += 15) {
  const arr = [];
  for (let lat = -75; lat <= 75; lat += 5) {
    arr.push(...latLngToUnit(lat, lon));
  }
  GRATICULE_LINES.push(new Float32Array(arr));
}

// Reusable spark sprite canvas (eliminates per-frame createRadialGradient allocations)
let cachedSparkSprite = null;
function getSparkSprite() {
  if (cachedSparkSprite || typeof document === "undefined") {
    return cachedSparkSprite;
  }
  const size = 32;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const sctx = c.getContext("2d");
  if (!sctx) return null;
  const grad = sctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, "rgba(15, 107, 79, 1)");
  grad.addColorStop(0.4, "rgba(115, 228, 191, 0.65)");
  grad.addColorStop(1, "rgba(115, 228, 191, 0)");
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, size, size);
  cachedSparkSprite = c;
  return c;
}

function makeProjector(centerLngDeg, centerLatDeg) {
  const lam0 = centerLngDeg * DEG;
  const phi0 = centerLatDeg * DEG;
  const cosLam = Math.cos(-lam0);
  const sinLam = Math.sin(-lam0);
  const cosPhi = Math.cos(phi0);
  const sinPhi = Math.sin(phi0);

  return {
    cosLam,
    sinLam,
    cosPhi,
    sinPhi,
    point(v) {
      const x1 = v[0] * cosLam + v[2] * sinLam;
      const z1 = -v[0] * sinLam + v[2] * cosLam;
      const y1 = v[1];
      return [x1, y1 * cosPhi - z1 * sinPhi, y1 * sinPhi + z1 * cosPhi];
    },
  };
}

// Reusable scratch buffers for zero-GC polygon projection
const SCRATCH_X = new Float32Array(512);
const SCRATCH_Y = new Float32Array(512);
const SCRATCH_Z = new Float32Array(512);

function traceFilledHemispherePolygon(ctx, arr, p, cx, cy, R) {
  const n = arr.length / 3;
  if (n < 3) return false;

  const { cosLam, sinLam, cosPhi, sinPhi } = p;
  let anyVisible = false;
  let allVisible = true;

  for (let i = 0; i < n; i++) {
    const vx = arr[i * 3];
    const vy = arr[i * 3 + 1];
    const vz = arr[i * 3 + 2];
    const x1 = vx * cosLam + vz * sinLam;
    const z1 = -vx * sinLam + vz * cosLam;
    const y2 = vy * cosPhi - z1 * sinPhi;
    const z2 = vy * sinPhi + z1 * cosPhi;
    SCRATCH_X[i] = x1;
    SCRATCH_Y[i] = y2;
    SCRATCH_Z[i] = z2;
    if (z2 >= 0) anyVisible = true;
    else allVisible = false;
  }
  if (!anyVisible) return false;

  if (allVisible) {
    ctx.moveTo(cx + SCRATCH_X[0] * R, cy - SCRATCH_Y[0] * R);
    for (let i = 1; i < n; i++) {
      ctx.lineTo(cx + SCRATCH_X[i] * R, cy - SCRATCH_Y[i] * R);
    }
    ctx.closePath();
    return true;
  }

  // Sutherland-Hodgman clip against z >= 0 with horizon-arc bridging
  const out = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const az = SCRATCH_Z[i];
    const bz = SCRATCH_Z[j];
    const aIn = az >= 0;
    const bIn = bz >= 0;

    if (aIn && bIn) {
      out.push({ x: SCRATCH_X[j], y: SCRATCH_Y[j], rim: false });
    } else if (aIn && !bIn) {
      const t = az / (az - bz);
      const hx = SCRATCH_X[i] + (SCRATCH_X[j] - SCRATCH_X[i]) * t;
      const hy = SCRATCH_Y[i] + (SCRATCH_Y[j] - SCRATCH_Y[i]) * t;
      const len = Math.hypot(hx, hy) || 1;
      out.push({ x: hx / len, y: hy / len, rim: true });
    } else if (!aIn && bIn) {
      const t = az / (az - bz);
      const hx = SCRATCH_X[i] + (SCRATCH_X[j] - SCRATCH_X[i]) * t;
      const hy = SCRATCH_Y[i] + (SCRATCH_Y[j] - SCRATCH_Y[i]) * t;
      const len = Math.hypot(hx, hy) || 1;
      out.push({ x: hx / len, y: hy / len, rim: true });
      out.push({ x: SCRATCH_X[j], y: SCRATCH_Y[j], rim: false });
    }
  }
  if (out.length < 3) return false;

  ctx.moveTo(cx + out[0].x * R, cy - out[0].y * R);
  for (let i = 1; i < out.length; i++) {
    const prev = out[i - 1];
    const curr = out[i];
    if (prev.rim && curr.rim) {
      const a0 = Math.atan2(prev.y, prev.x);
      let da = Math.atan2(curr.y, curr.x) - a0;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      const steps = Math.max(2, Math.ceil(Math.abs(da) / 0.14));
      for (let s = 1; s <= steps; s++) {
        const ang = a0 + (da * s) / steps;
        ctx.lineTo(cx + Math.cos(ang) * R, cy - Math.sin(ang) * R);
      }
    } else {
      ctx.lineTo(cx + curr.x * R, cy - curr.y * R);
    }
  }
  const last = out[out.length - 1];
  const first = out[0];
  if (last.rim && first.rim) {
    const a0 = Math.atan2(last.y, last.x);
    let da = Math.atan2(first.y, first.x) - a0;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    const steps = Math.max(2, Math.ceil(Math.abs(da) / 0.14));
    for (let s = 1; s < steps; s++) {
      const ang = a0 + (da * s) / steps;
      ctx.lineTo(cx + Math.cos(ang) * R, cy - Math.sin(ang) * R);
    }
  }
  ctx.closePath();
  return true;
}

function traceVisibleStroke(ctx, arr, p, cx, cy, R, closed = true) {
  const n = arr.length / 3;
  if (n < 2) return;
  const { cosLam, sinLam, cosPhi, sinPhi } = p;
  const end = closed ? n : n - 1;
  let drawing = false;

  const vx0 = arr[0];
  const vy0 = arr[1];
  const vz0 = arr[2];
  let px = vx0 * cosLam + vz0 * sinLam;
  let z1 = -vx0 * sinLam + vz0 * cosLam;
  let py = vy0 * cosPhi - z1 * sinPhi;
  let pz = vy0 * sinPhi + z1 * cosPhi;

  for (let i = 0; i < end; i++) {
    const j = (i + 1) % n;
    const vx = arr[j * 3];
    const vy = arr[j * 3 + 1];
    const vz = arr[j * 3 + 2];
    const nx = vx * cosLam + vz * sinLam;
    const nz1 = -vx * sinLam + vz * cosLam;
    const ny = vy * cosPhi - nz1 * sinPhi;
    const nz = vy * sinPhi + nz1 * cosPhi;

    const pIn = pz >= 0;
    const nIn = nz >= 0;
    if (pIn && nIn) {
      if (!drawing) {
        ctx.moveTo(cx + px * R, cy - py * R);
        drawing = true;
      }
      ctx.lineTo(cx + nx * R, cy - ny * R);
    } else if (pIn && !nIn) {
      const t = pz / (pz - nz);
      if (!drawing) ctx.moveTo(cx + px * R, cy - py * R);
      ctx.lineTo(cx + (px + (nx - px) * t) * R, cy - (py + (ny - py) * t) * R);
      drawing = false;
    } else if (!pIn && nIn) {
      const t = pz / (pz - nz);
      ctx.moveTo(cx + (px + (nx - px) * t) * R, cy - (py + (ny - py) * t) * R);
      ctx.lineTo(cx + nx * R, cy - ny * R);
      drawing = true;
    } else {
      drawing = false;
    }
    px = nx;
    py = ny;
    pz = nz;
  }
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Dual-layer zero-lag interactive cartographic globe focused on Poland & Europe:
 * - Static base canvas caches the entire Natural Earth 1:110m map, ocean lighting,
 *   bezel, range rings & Poland highlight — zero polygon redraws when idle.
 * - Ultra-lightweight FX overlay canvas only animates 5 tiny corridor pulses.
 * - Zero shadowBlur / zero per-frame gradient allocations / pauses offscreen & on hidden tabs.
 */
export function PolandHubVisual({
  className = "",
  variant = "section",
  activeRegionId = null,
  onRegionHover,
}) {
  const isSection = variant === "section";
  const lang = useLang();
  const stageRef = useRef(null);
  const baseCanvasRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const onRegionHoverRef = useRef(onRegionHover);

  useEffect(() => {
    onRegionHoverRef.current = onRegionHover;
  }, [onRegionHover]);

  const stateRef = useRef({
    targetLng: DEFAULT_CENTER.lng,
    targetLat: DEFAULT_CENTER.lat,
    currentLng: DEFAULT_CENTER.lng,
    currentLat: DEFAULT_CENTER.lat,
    renderedLng: NaN,
    renderedLat: NaN,
    dragging: false,
    dragPointerType: "mouse",
    dragConfirmed: false,
    dragStartX: 0,
    dragStartY: 0,
    dragStartLng: DEFAULT_CENTER.lng,
    dragStartLat: DEFAULT_CENTER.lat,
    hoveredId: null,
    externalHoveredId: null,
    userMoved: false,
    projectedNodes: [],
    hqScreen: null,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [userMoved, setUserMoved] = useState(false);
  const [hoveredRegion, setHoveredRegion] = useState(null);

  // Sync external corridor chip hover/selection with globe highlight + gentle camera lean
  useEffect(() => {
    const s = stateRef.current;
    s.externalHoveredId = activeRegionId;
    if (activeRegionId && !s.dragging && !s.userMoved) {
      const region = ENRICHED_REGIONS.find((r) => r.id === activeRegionId);
      if (region) {
        s.targetLng = clamp(
          DEFAULT_CENTER.lng + (region.lng - HQ.lng) * 0.2,
          ORBIT_LIMITS.minLng,
          ORBIT_LIMITS.maxLng,
        );
        s.targetLat = clamp(
          DEFAULT_CENTER.lat + (region.lat - HQ.lat) * 0.14,
          ORBIT_LIMITS.minLat,
          ORBIT_LIMITS.maxLat,
        );
      }
    } else if (!activeRegionId && !s.dragging && !s.userMoved) {
      s.targetLng = DEFAULT_CENTER.lng;
      s.targetLat = DEFAULT_CENTER.lat;
    }
    stageRef.current?.__vcWake?.();
  }, [activeRegionId]);

  const handleReset = useCallback(() => {
    const s = stateRef.current;
    s.targetLng = DEFAULT_CENTER.lng;
    s.targetLat = DEFAULT_CENTER.lat;
    s.userMoved = false;
    setUserMoved(false);
    stageRef.current?.__vcWake?.();
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const baseCanvas = baseCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!stage || !baseCanvas || !fxCanvas) return;

    const bctx = baseCanvas.getContext("2d");
    const fctx = fxCanvas.getContext("2d");
    if (!bctx || !fctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sparkSprite = getSparkSprite();

    let disposed = false;
    let rafId = 0;
    let isVisible = true;
    let isPageVisible = !document.hidden;
    let width = Math.max(1, Math.round(stage.clientWidth || 420));
    let height = Math.max(1, Math.round(stage.clientHeight || 310));
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Pre-baked static studio backdrop (aura, shadow, bezel, ticks, ocean, Fresnel)
    // Only rebuilt on resize — never during drag!
    let chromeCanvas = document.createElement("canvas");
    let chromeCtx = chromeCanvas.getContext("2d");
    let metrics = { cx: 0, cy: 0, R: 100, sc: 1 };

    function rebuildChrome() {
      const cx = width * 0.5;
      const cy = height * 0.5;
      const R = isSection
        ? Math.min(width * 0.455, height * 0.45)
        : Math.min(width * 0.43, height * 0.435);
      const sc = clamp(R / 170, 0.78, 1.48);
      metrics = { cx, cy, R, sc };

      const pw = Math.round(width * dpr);
      const ph = Math.round(height * dpr);
      chromeCanvas.width = pw;
      chromeCanvas.height = ph;
      chromeCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      chromeCtx.clearRect(0, 0, width, height);

      // 1. Soft atmospheric aura
      const aura = chromeCtx.createRadialGradient(
        cx,
        cy,
        R * 0.74,
        cx,
        cy,
        R * 1.24,
      );
      aura.addColorStop(
        0,
        isSection ? "rgba(115, 228, 191, 0.28)" : "rgba(115, 228, 191, 0.22)",
      );
      aura.addColorStop(
        0.55,
        isSection ? "rgba(217, 245, 232, 0.22)" : "rgba(217, 245, 232, 0.18)",
      );
      aura.addColorStop(1, "rgba(255, 255, 255, 0)");
      chromeCtx.fillStyle = aura;
      chromeCtx.beginPath();
      chromeCtx.arc(cx, cy, R * 1.24, 0, Math.PI * 2);
      chromeCtx.fill();

      // 2. Contact shadow beneath sphere
      chromeCtx.save();
      chromeCtx.translate(cx, cy + R * 0.99);
      chromeCtx.scale(1, 0.16);
      const shadow = chromeCtx.createRadialGradient(0, 0, 0, 0, 0, R * 0.72);
      shadow.addColorStop(0, "rgba(18, 51, 43, 0.13)");
      shadow.addColorStop(0.6, "rgba(15, 107, 79, 0.05)");
      shadow.addColorStop(1, "rgba(15, 107, 79, 0)");
      chromeCtx.fillStyle = shadow;
      chromeCtx.beginPath();
      chromeCtx.arc(0, 0, R * 0.72, 0, Math.PI * 2);
      chromeCtx.fill();
      chromeCtx.restore();

      // 3. Outer bezel ring + degree ticks
      const bezelR = R + 10 * sc;
      chromeCtx.beginPath();
      chromeCtx.arc(cx, cy, bezelR, 0, Math.PI * 2);
      chromeCtx.strokeStyle = isSection
        ? "rgba(15, 107, 79, 0.14)"
        : "rgba(15, 107, 79, 0.11)";
      chromeCtx.lineWidth = 0.9;
      chromeCtx.stroke();

      chromeCtx.beginPath();
      for (let deg = 0; deg < 360; deg += 10) {
        const a = deg * DEG;
        const isMajor = deg % 90 === 0;
        const isMedium = deg % 30 === 0;
        const inner = bezelR - (isMajor ? 6 : isMedium ? 3.5 : 2) * sc;
        chromeCtx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        chromeCtx.lineTo(cx + Math.cos(a) * bezelR, cy + Math.sin(a) * bezelR);
      }
      chromeCtx.strokeStyle = isSection
        ? "rgba(15, 107, 79, 0.22)"
        : "rgba(15, 107, 79, 0.18)";
      chromeCtx.lineWidth = 0.85;
      chromeCtx.stroke();

      if (isSection && R >= 190) {
        chromeCtx.save();
        chromeCtx.font = '600 9px "Inter", system-ui, sans-serif';
        chromeCtx.fillStyle = "rgba(15, 107, 79, 0.42)";
        chromeCtx.textAlign = "center";
        chromeCtx.textBaseline = "middle";
        const labelR = bezelR + 12;
        chromeCtx.fillText("N", cx, cy - labelR);
        chromeCtx.fillText("S", cx, cy + labelR);
        chromeCtx.fillText("W", cx - labelR, cy);
        chromeCtx.fillText("E", cx + labelR, cy);
        chromeCtx.restore();
      }

      // 4. Illuminated ocean surface base inside circle
      chromeCtx.save();
      chromeCtx.beginPath();
      chromeCtx.arc(cx, cy, R, 0, Math.PI * 2);
      chromeCtx.clip();

      const oceanGrad = chromeCtx.createRadialGradient(
        cx - R * 0.34,
        cy - R * 0.38,
        R * 0.06,
        cx,
        cy,
        R * 1.08,
      );
      oceanGrad.addColorStop(0, "#FFFFFF");
      oceanGrad.addColorStop(0.45, "#F9FDFB");
      oceanGrad.addColorStop(0.8, "#EDF7F2");
      oceanGrad.addColorStop(1, "#DCECE4");
      chromeCtx.fillStyle = oceanGrad;
      chromeCtx.fillRect(cx - R, cy - R, R * 2, R * 2);
      chromeCtx.restore();
    }

    // Draw the expensive map layer ONLY when view angle or size changes
    function drawBaseMap(lng, lat) {
      const { cx, cy, R, sc } = metrics;
      const p = makeProjector(lng, lat);

      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.clearRect(0, 0, width, height);

      // Instant blit of pre-baked studio backdrop + ocean
      bctx.drawImage(chromeCanvas, 0, 0, width, height);

      // Clip interior map layers to the sphere
      bctx.save();
      bctx.beginPath();
      bctx.arc(cx, cy, R, 0, Math.PI * 2);
      bctx.clip();

      // Graticule
      bctx.beginPath();
      for (let i = 0; i < GRATICULE_LINES.length; i++) {
        traceVisibleStroke(bctx, GRATICULE_LINES[i], p, cx, cy, R, false);
      }
      bctx.strokeStyle = "rgba(15, 107, 79, 0.085)";
      bctx.lineWidth = 0.65;
      bctx.stroke();

      // Context landmasses
      bctx.beginPath();
      for (let i = 0; i < PRECOMP_CONTEXT.length; i++) {
        traceFilledHemispherePolygon(bctx, PRECOMP_CONTEXT[i], p, cx, cy, R);
      }
      bctx.fillStyle = "#DCECE4";
      bctx.fill();

      bctx.beginPath();
      for (let i = 0; i < PRECOMP_CONTEXT.length; i++) {
        traceVisibleStroke(bctx, PRECOMP_CONTEXT[i], p, cx, cy, R, true);
      }
      bctx.strokeStyle = "rgba(15, 107, 79, 0.16)";
      bctx.lineWidth = 0.6;
      bctx.lineJoin = "round";
      bctx.stroke();

      // Europe landmasses
      bctx.beginPath();
      for (let i = 0; i < PRECOMP_EUROPE.length; i++) {
        traceFilledHemispherePolygon(bctx, PRECOMP_EUROPE[i], p, cx, cy, R);
      }
      bctx.fillStyle = "#C1E3D4";
      bctx.fill();

      bctx.beginPath();
      for (let i = 0; i < PRECOMP_EUROPE.length; i++) {
        traceVisibleStroke(bctx, PRECOMP_EUROPE[i], p, cx, cy, R, true);
      }
      bctx.strokeStyle = "rgba(15, 107, 79, 0.36)";
      bctx.lineWidth = 0.82;
      bctx.lineJoin = "round";
      bctx.stroke();

      // Poland hero highlight
      const hqP = p.point(HQ_UNIT);
      const hqX = cx + hqP[0] * R;
      const hqY = cy - hqP[1] * R;
      stateRef.current.hqScreen = { x: hqX, y: hqY, z: hqP[2] };

      bctx.beginPath();
      for (let i = 0; i < PRECOMP_POLAND.length; i++) {
        traceFilledHemispherePolygon(bctx, PRECOMP_POLAND[i], p, cx, cy, R);
      }
      const polandFill = bctx.createRadialGradient(hqX, hqY, 2, hqX, hqY, R * 0.24);
      polandFill.addColorStop(0, "rgba(15, 107, 79, 0.56)");
      polandFill.addColorStop(1, "rgba(15, 107, 79, 0.36)");
      bctx.fillStyle = polandFill;
      bctx.fill();

      bctx.beginPath();
      for (let i = 0; i < PRECOMP_POLAND.length; i++) {
        traceVisibleStroke(bctx, PRECOMP_POLAND[i], p, cx, cy, R, true);
      }
      bctx.strokeStyle = "#0B523C";
      bctx.lineWidth = 1.45;
      bctx.lineJoin = "round";
      bctx.stroke();

      // Spherical geodesic range rings (500 km & 1,000 km)
      bctx.save();
      bctx.setLineDash([3 * sc, 4 * sc]);
      bctx.beginPath();
      traceVisibleStroke(bctx, RANGE_500, p, cx, cy, R, false);
      bctx.strokeStyle = "rgba(15, 107, 79, 0.34)";
      bctx.lineWidth = 0.9 * sc;
      bctx.stroke();

      bctx.beginPath();
      traceVisibleStroke(bctx, RANGE_1000, p, cx, cy, R, false);
      bctx.strokeStyle = "rgba(15, 107, 79, 0.24)";
      bctx.lineWidth = 0.8 * sc;
      bctx.stroke();
      bctx.restore();

      // Single crisp 1,000 km label placed in open NE space
      if (isSection && R >= 180) {
        const lp = p.point(RANGE_1000_LABEL);
        if (lp[2] > 0.25) {
          const lx = cx + lp[0] * R;
          const ly = cy - lp[1] * R;
          const text = "1,000 km";
          bctx.font = '600 9px "Inter", system-ui, sans-serif';
          bctx.textAlign = "center";
          bctx.textBaseline = "middle";
          const tw = bctx.measureText(text).width + 10;
          drawRoundedRect(bctx, lx - tw / 2, ly - 7.5, tw, 15, 7.5);
          bctx.fillStyle = "rgba(255, 255, 255, 0.92)";
          bctx.fill();
          bctx.strokeStyle = "rgba(15, 107, 79, 0.18)";
          bctx.lineWidth = 0.7;
          bctx.stroke();
          bctx.fillStyle = "rgba(15, 107, 79, 0.9)";
          bctx.fillText(text, lx, ly + 0.3);
        }
      }

      // Subtle inner Fresnel shading & top-left highlight (only baked into base!)
      const rimShade = bctx.createRadialGradient(
        cx - R * 0.28,
        cy - R * 0.3,
        R * 0.56,
        cx,
        cy,
        R,
      );
      rimShade.addColorStop(0, "rgba(255, 255, 255, 0)");
      rimShade.addColorStop(0.76, "rgba(15, 107, 79, 0)");
      rimShade.addColorStop(0.94, "rgba(15, 107, 79, 0.08)");
      rimShade.addColorStop(1, "rgba(18, 51, 43, 0.15)");
      bctx.fillStyle = rimShade;
      bctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      const gloss = bctx.createRadialGradient(
        cx - R * 0.38,
        cy - R * 0.42,
        0,
        cx - R * 0.38,
        cy - R * 0.42,
        R * 0.52,
      );
      gloss.addColorStop(0, "rgba(255, 255, 255, 0.42)");
      gloss.addColorStop(1, "rgba(255, 255, 255, 0)");
      bctx.fillStyle = gloss;
      bctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      bctx.restore();

      // Outer crisp sphere silhouette rim
      bctx.beginPath();
      bctx.arc(cx, cy, R, 0, Math.PI * 2);
      bctx.strokeStyle = "rgba(15, 107, 79, 0.26)";
      bctx.lineWidth = 1.1;
      bctx.stroke();

      stateRef.current.renderedLng = lng;
      stateRef.current.renderedLat = lat;
    }

    // Ultra-fast overlay draw (< 0.25 ms/frame): only 5 arcs, 5 cached spark sprites, 5 pins, 1 HQ pin
    function drawOverlay(elapsed) {
      const s = stateRef.current;
      const { cx, cy, R, sc } = metrics;
      const p = makeProjector(s.renderedLng, s.renderedLat);
      const focusedId = s.hoveredId || s.externalHoveredId;

      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.clearRect(0, 0, width, height);

      const nextNodes = [];
      let hasActiveHover = false;

      for (let rIdx = 0; rIdx < ENRICHED_REGIONS.length; rIdx++) {
        const region = ENRICHED_REGIONS[rIdx];
        const endP = p.point(region.unit);
        const endVisible = endP[2] > 0.02;
        const ex = cx + endP[0] * R;
        const ey = cy - endP[1] * R;
        const isHovered = focusedId === region.id;

        if (endVisible) {
          nextNodes.push({ id: region.id, x: ex, y: ey, region });
          if (isHovered) hasActiveHover = true;
        }

        // Arc curve (flat crisp stroke — zero per-frame gradient allocations)
        const { pts, count } = region.arc;
        fctx.beginPath();
        let started = false;
        for (let i = 0; i < count; i++) {
          const ap = p.point([pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]]);
          if (ap[2] > -0.04) {
            const ax = cx + ap[0] * R;
            const ay = cy - ap[1] * R;
            if (!started) {
              fctx.moveTo(ax, ay);
              started = true;
            } else {
              fctx.lineTo(ax, ay);
            }
          }
        }
        if (started) {
          fctx.strokeStyle = isHovered
            ? "rgba(15, 107, 79, 0.82)"
            : focusedId
              ? "rgba(15, 107, 79, 0.14)"
              : "rgba(15, 107, 79, 0.36)";
          fctx.lineWidth = (isHovered ? 2.1 : 1.1) * sc;
          fctx.lineCap = "round";
          fctx.stroke();
        }

        // Traveling spark sprite (pre-baked offscreen texture — zero allocations!)
        if (sparkSprite && (!prefersReduced || isHovered)) {
          const u = prefersReduced
            ? 0.56
            : (elapsed * region.speed + region.phaseOffset) % 1;
          const idx = Math.min(count - 1, Math.floor(u * (count - 1)));
          const sp = p.point([
            pts[idx * 3],
            pts[idx * 3 + 1],
            pts[idx * 3 + 2],
          ]);
          if (sp[2] > 0.02) {
            const sx = cx + sp[0] * R;
            const sy = cy - sp[1] * R;
            const sr = (isHovered ? 8 : 5.8) * sc;
            fctx.globalAlpha = Math.sin(u * Math.PI) * (isHovered ? 0.96 : 0.72);
            fctx.drawImage(sparkSprite, sx - sr, sy - sr, sr * 2, sr * 2);
            fctx.globalAlpha = 1;
          }
        }

        // Endpoint pin
        if (endVisible) {
          const pinR = (isHovered ? 5.2 : 3.5) * sc;
          fctx.beginPath();
          fctx.arc(ex, ey, pinR + 2.4 * sc, 0, Math.PI * 2);
          fctx.fillStyle = isHovered
            ? "rgba(15, 107, 79, 0.16)"
            : "rgba(255, 255, 255, 0.88)";
          fctx.fill();

          fctx.beginPath();
          fctx.arc(ex, ey, pinR, 0, Math.PI * 2);
          fctx.fillStyle = isHovered ? "#0F6B4F" : "#2AA67F";
          fctx.fill();
          fctx.strokeStyle = "#FFFFFF";
          fctx.lineWidth = (isHovered ? 1.5 : 1.1) * sc;
          fctx.stroke();
        }
      }

      s.projectedNodes = nextNodes;

      // Primary Gorzno, Poland beacon + crisp callout pill (zero shadowBlur!)
      const hq = s.hqScreen;
      if (hq && hq.z > 0) {
        // Soft radar pulse ring (lightweight single stroke arc — zero allocations)
        if (!prefersReduced) {
          for (let k = 0; k < 2; k++) {
            const phase = (elapsed * 0.42 + k * 0.5) % 1;
            const pr = (6 + phase * 22) * sc;
            const po = (1 - phase) * (1 - phase) * 0.52;
            fctx.beginPath();
            fctx.arc(hq.x, hq.y, pr, 0, Math.PI * 2);
            fctx.strokeStyle = `rgba(15, 107, 79, ${po.toFixed(3)})`;
            fctx.lineWidth = 1.2;
            fctx.stroke();
          }
        }

        if (sparkSprite) {
          const gr = 14 * sc;
          fctx.globalAlpha = 0.35;
          fctx.drawImage(sparkSprite, hq.x - gr, hq.y - gr, gr * 2, gr * 2);
          fctx.globalAlpha = 1;
        }

        // Crisp subtle drop halo + white collar + deep emerald core
        fctx.beginPath();
        fctx.arc(hq.x, hq.y, 7.6 * sc, 0, Math.PI * 2);
        fctx.fillStyle = "rgba(18, 51, 43, 0.10)";
        fctx.fill();

        fctx.beginPath();
        fctx.arc(hq.x, hq.y, 6.2 * sc, 0, Math.PI * 2);
        fctx.fillStyle = "#FFFFFF";
        fctx.fill();

        fctx.beginPath();
        fctx.arc(hq.x, hq.y, 4.4 * sc, 0, Math.PI * 2);
        fctx.fillStyle = "#0F6B4F";
        fctx.fill();

        if (!hasActiveHover) {
          const text = "Gorzno · PL";
          const fontSize = Math.round(10.5 * clamp(sc, 0.95, 1.15));
          fctx.font = `600 ${fontSize}px "Inter", system-ui, sans-serif`;
          const tw = fctx.measureText(text).width;
          const pw = tw + 16;
          const ph = 22;
          let bx = hq.x + 14 * sc;
          const by = hq.y - ph / 2;
          if (bx + pw > width - 10) bx = hq.x - 14 * sc - pw;

          fctx.beginPath();
          fctx.moveTo(hq.x + (bx > hq.x ? 6.6 * sc : -6.6 * sc), hq.y);
          fctx.lineTo(bx > hq.x ? bx : bx + pw, hq.y);
          fctx.strokeStyle = "rgba(15, 107, 79, 0.45)";
          fctx.lineWidth = 1;
          fctx.stroke();

          // Soft fake shadow rect (0 cost vs shadowBlur)
          drawRoundedRect(fctx, bx, by + 2, pw, ph, 11);
          fctx.fillStyle = "rgba(18, 51, 43, 0.08)";
          fctx.fill();

          drawRoundedRect(fctx, bx, by, pw, ph, 11);
          fctx.fillStyle = "rgba(255, 255, 255, 0.96)";
          fctx.fill();
          fctx.strokeStyle = "rgba(15, 107, 79, 0.24)";
          fctx.lineWidth = 0.9;
          fctx.stroke();

          fctx.fillStyle = "#12332B";
          fctx.textAlign = "center";
          fctx.textBaseline = "middle";
          fctx.fillText(text, bx + pw / 2, by + ph / 2 + 0.4);
        }
      }
    }

    function resize(force = false) {
      const nextW = Math.max(1, Math.round(stage.clientWidth || 420));
      const nextH = Math.max(1, Math.round(stage.clientHeight || 310));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(nextW * nextDpr);
      const ph = Math.round(nextH * nextDpr);
      if (force || baseCanvas.width !== pw || baseCanvas.height !== ph) {
        width = nextW;
        height = nextH;
        dpr = nextDpr;
        baseCanvas.width = pw;
        baseCanvas.height = ph;
        baseCanvas.style.width = `${width}px`;
        baseCanvas.style.height = `${height}px`;
        fxCanvas.width = pw;
        fxCanvas.height = ph;
        fxCanvas.style.width = `${width}px`;
        fxCanvas.style.height = `${height}px`;
        rebuildChrome();
        const s = stateRef.current;
        drawBaseMap(s.currentLng, s.currentLat);
      }
    }

    const startTime = performance.now();

    function tick(now) {
      rafId = 0;
      if (disposed || !isVisible || !isPageVisible) return;

      const s = stateRef.current;
      const elapsed = prefersReduced ? 1.2 : (now - startTime) * 0.001;

      const ease = s.dragging ? 0.32 : 0.12;
      const dLng = s.targetLng - s.currentLng;
      const dLat = s.targetLat - s.currentLat;
      const isMoving = Math.abs(dLng) > 0.02 || Math.abs(dLat) > 0.02;

      if (isMoving) {
        s.currentLng += dLng * ease;
        s.currentLat += dLat * ease;
      } else {
        s.currentLng = s.targetLng;
        s.currentLat = s.targetLat;
      }

      // Redraw the expensive base map ONLY when the view angle actually changed
      if (
        Number.isNaN(s.renderedLng) ||
        Number.isNaN(s.renderedLat) ||
        Math.abs(s.currentLng - s.renderedLng) > 0.015 ||
        Math.abs(s.currentLat - s.renderedLat) > 0.015
      ) {
        drawBaseMap(s.currentLng, s.currentLat);
      }

      // Lightweight overlay update (< 0.25 ms)
      drawOverlay(elapsed);

      if (!prefersReduced || isMoving || s.dragging) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function wake() {
      if (disposed || !isVisible || !isPageVisible || rafId) return;
      rafId = requestAnimationFrame(tick);
    }

    resize(true);
    drawOverlay(0);
    stage.__vcWake = wake;

    if (!prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
      drawOverlay((performance.now() - startTime) * 0.001);
      wake();
    });
    resizeObserver.observe(stage);

    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) wake();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.04 },
    );
    visObs.observe(stage);

    function onVisibilityChange() {
      isPageVisible = !document.hidden;
      if (isPageVisible) wake();
      else if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visObs.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (stage.__vcWake) delete stage.__vcWake;
      chromeCanvas = null;
      chromeCtx = null;
    };
  }, [isSection]);

  const updateHover = useCallback((clientX, clientY) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const s = stateRef.current;

    let best = null;
    let bestDist = 24;
    for (let i = 0; i < s.projectedNodes.length; i++) {
      const node = s.projectedNodes[i];
      const d = Math.hypot(x - node.x, y - node.y);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }

    const nextId = best ? best.id : null;
    if (nextId !== s.hoveredId) {
      s.hoveredId = nextId;
      onRegionHoverRef.current?.(nextId);
      setHoveredRegion(
        best
          ? {
              id: best.id,
              label: best.region.label,
              distanceKm: best.region.distanceKm,
              x: best.x,
              y: best.y,
            }
          : null,
      );
      stage.__vcWake?.();
    }
  }, []);

  const onPointerDown = useCallback((e) => {
    const s = stateRef.current;
    s.dragging = true;
    s.dragPointerType = e.pointerType || "mouse";
    s.dragConfirmed = s.dragPointerType === "mouse";
    s.dragStartX = e.clientX;
    s.dragStartY = e.clientY;
    s.dragStartLng = s.targetLng;
    s.dragStartLat = s.targetLat;
    if (s.dragConfirmed) {
      setIsDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    stageRef.current?.__vcWake?.();
  }, []);

  const onPointerMove = useCallback(
    (e) => {
      const s = stateRef.current;
      if (s.dragging) {
        const dx = e.clientX - s.dragStartX;
        const dy = e.clientY - s.dragStartY;
        if (!s.dragConfirmed && s.dragPointerType !== "mouse") {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          if (Math.abs(dy) > Math.abs(dx)) {
            s.dragging = false;
            setIsDragging(false);
            return;
          }
          s.dragConfirmed = true;
          setIsDragging(true);
        }
        s.targetLng = clamp(
          s.dragStartLng - dx * 0.28,
          ORBIT_LIMITS.minLng,
          ORBIT_LIMITS.maxLng,
        );
        s.targetLat = clamp(
          s.dragStartLat + dy * 0.24,
          ORBIT_LIMITS.minLat,
          ORBIT_LIMITS.maxLat,
        );
        if (Math.hypot(dx, dy) > 4 && !s.userMoved) {
          s.userMoved = true;
          setUserMoved(true);
        }
        stageRef.current?.__vcWake?.();
      } else {
        updateHover(e.clientX, e.clientY);
      }
    },
    [updateHover],
  );

  const onPointerUp = useCallback((e) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    s.dragging = false;
    setIsDragging(false);
    if (e.pointerType === "mouse" && e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
  }, []);

  const onPointerLeave = useCallback(() => {
    const s = stateRef.current;
    s.dragging = false;
    s.hoveredId = null;
    onRegionHoverRef.current?.(null);
    setIsDragging(false);
    setHoveredRegion(null);
    stageRef.current?.__vcWake?.();
  }, []);

  if (isSection) {
    return (
      <div className={`relative w-full ${className}`}>
        {/* Floating minimal top-right orbit control */}
        <div className="pointer-events-none absolute top-1 right-1 z-10 flex items-center gap-2 sm:top-4 sm:right-4">
          {userMoved ? (
            <button
              type="button"
              onClick={handleReset}
              className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-green-700/20 bg-white/95 px-2.5 py-1 text-[0.65rem] font-medium text-green-900 shadow-[0_6px_18px_-10px_rgba(18,51,43,0.2)] transition-colors hover:border-green-700/45 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 sm:px-3 sm:text-[0.7rem]"
            >
              <RotateCcw className="size-3" aria-hidden="true" />
              {lang === "pl" ? "Resetuj widok" : "Reset view"}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-white/90 px-2.5 py-0.5 text-[0.625rem] font-medium text-brand-muted sm:px-3 sm:py-1 sm:text-[0.68rem]">
              <span className="size-1.5 rounded-full bg-mint" aria-hidden="true" />
              {lang === "pl" ? "Przeciągnij, aby obrócić" : "Drag to explore"}
            </span>
          )}
        </div>

        {/* Dual-canvas borderless globe stage */}
        <div
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerLeave}
          className={`relative h-[300px] w-full touch-pan-y select-none overflow-visible sm:h-[460px] lg:h-[580px] lg:touch-none xl:h-[630px] ${
            isDragging
              ? "cursor-grabbing"
              : hoveredRegion
                ? "cursor-pointer"
                : "cursor-grab"
          }`}
        >
          {/* Cached static map canvas — 0 CPU when idle */}
          <canvas
            ref={baseCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 block h-full w-full"
          />
          {/* Lightweight animated pulse overlay canvas */}
          <canvas
            ref={fxCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 block h-full w-full"
          />

          {/* Subtle bottom-right ring scale legend */}
          <div className="pointer-events-none absolute right-1 bottom-1 z-10 inline-flex items-center gap-1.5 rounded-full border border-border/75 bg-white/90 px-2.5 py-0.5 text-[0.6rem] font-medium text-brand-muted sm:right-4 sm:bottom-4 sm:gap-2 sm:px-3 sm:py-1 sm:text-[0.65rem]">
            <span
              className="h-0 w-3 border-t border-dashed border-green-700/60"
              aria-hidden="true"
            />
            <span className="tabular-nums">
              {lang === "pl" ? "Okręgi 500 · 1 000 km" : "500 · 1,000 km rings"}
            </span>
          </div>

          {hoveredRegion && (
            <div
              role="status"
              style={{
                left: `clamp(84px, ${hoveredRegion.x}px, calc(100% - 84px))`,
                top: `${Math.max(18, hoveredRegion.y - 42)}px`,
              }}
              className="pointer-events-none absolute z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-green-700/20 bg-white px-3.5 py-1.5 text-xs shadow-[0_10px_26px_-10px_rgba(18,51,43,0.24)]"
            >
              <span className="font-semibold text-green-900">
                {getLocalized(hoveredRegion.label, lang)}
              </span>
              <span className="mx-1.5 text-brand-muted/50">·</span>
              <span className="tabular-nums font-medium text-green-700">
                ~{hoveredRegion.distanceKm.toLocaleString(lang === "pl" ? "pl-PL" : "en-US")} km
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-border bg-white shadow-[0_1px_3px_rgba(18,51,43,0.04),0_18px_42px_-26px_rgba(15,107,79,0.22)] ${className}`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/60 bg-gradient-to-r from-[#F4FBF7] to-white px-5 py-2.5">
        <span className="inline-flex items-center gap-2 text-[0.65rem] font-semibold tracking-[0.14em] text-green-700 uppercase">
          <span className="size-1.5 rounded-full bg-mint" aria-hidden="true" />
          {lang === "pl" ? "Europa Środkowa" : "Central Europe"}
        </span>
        {userMoved ? (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-border bg-white px-2.5 py-0.5 text-[0.65rem] font-medium text-green-900 transition-colors hover:border-green-700/40 hover:text-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            <RotateCcw className="size-2.5" aria-hidden="true" />
            {lang === "pl" ? "Resetuj" : "Reset"}
          </button>
        ) : (
          <span className="text-[0.65rem] font-medium text-brand-muted/80">
            {lang === "pl" ? "Przeciągnij, aby obrócić" : "Drag to explore"}
          </span>
        )}
      </div>

      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerLeave}
        className={`relative h-[260px] w-full touch-pan-y select-none overflow-hidden bg-[radial-gradient(circle_at_50%_46%,#F2FBF6_0%,#FAFDFC_58%,#FFFFFF_100%)] sm:h-[320px] lg:touch-none ${
          isDragging
            ? "cursor-grabbing"
            : hoveredRegion
              ? "cursor-pointer"
              : "cursor-grab"
        }`}
      >
        <canvas
          ref={baseCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />
        <canvas
          ref={fxCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />

        {hoveredRegion && (
          <div
            role="status"
            style={{
              left: `clamp(72px, ${hoveredRegion.x}px, calc(100% - 72px))`,
              top: `${Math.max(20, hoveredRegion.y - 36)}px`,
            }}
            className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap rounded-full border border-green-700/20 bg-white px-3 py-1 text-[0.68rem] shadow-[0_8px_20px_-10px_rgba(18,51,43,0.24)]"
          >
            <span className="font-semibold text-green-900">
              {getLocalized(hoveredRegion.label, lang)}
            </span>
            <span className="mx-1.5 text-brand-muted/50">·</span>
            <span className="tabular-nums font-medium text-green-700">
              ~{hoveredRegion.distanceKm.toLocaleString(lang === "pl" ? "pl-PL" : "en-US")} km
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/75 bg-white px-5 py-3.5 text-xs">
        <span className="inline-flex items-center gap-2 font-semibold text-green-900">
          <span className="relative flex size-2" aria-hidden="true">
            <span className="vc-beacon-ring absolute inline-flex h-full w-full rounded-full bg-mint opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-green-700" />
          </span>
          <span>
            {company.city}, {getLocalized(company.country, lang)}
          </span>
        </span>
        <span className="tabular-nums text-[0.7rem] font-medium tracking-[0.01em] text-brand-muted">
          51.85° N · 21.65° E
        </span>
      </div>
    </div>
  );
}
