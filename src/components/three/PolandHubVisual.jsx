import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { company } from "@/data/company";
import { getLocalized } from "@/lib/visibility";
import { useLang } from "@/i18n";

function latLngToVec3(latDeg, lngDeg, radius) {
  const phi = ((90 - latDeg) * Math.PI) / 180;
  const theta = ((lngDeg + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

// Simplified accurate world landmass polygons [lng, lat] for crisp equirectangular CanvasTexture
const LAND_POLYGONS = [
  // Continental Europe + Scandinavia + Eurasia (simplified crisp silhouette)
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [6, 53], [9, 54], [8, 57],
    [10, 56], [12, 54], [15, 54], [19, 55], [22, 55], [24, 57], [28, 60], [22, 61],
    [21, 64], [25, 66], [20, 69], [28, 71], [40, 68], [55, 70], [72, 72], [95, 74],
    [120, 72], [145, 70], [170, 66], [160, 59], [142, 53], [135, 44], [129, 36],
    [122, 31], [118, 24], [109, 20], [109, 12], [104, 1], [100, 14], [96, 17],
    [88, 22], [80, 13], [77, 8], [72, 21], [66, 25], [56, 27], [51, 29], [59, 22],
    [52, 16], [43, 13], [38, 21], [35, 31], [36, 36], [27, 36], [26, 40], [23, 38],
    [20, 40], [19, 42], [14, 45], [16, 41], [18, 40], [15, 38], [13, 41], [9, 44],
    [5, 43], [3, 42], [0, 39], [-5, 36],
  ],
  // UK
  [[-6, 50], [-5, 55], [-4, 58], [-2, 58], [0, 53], [1, 51], [-2, 50]],
  // Ireland
  [[-10, 52], [-10, 55], [-6, 55], [-6, 52]],
  // Iceland
  [[-24, 64], [-19, 66], [-14, 65], [-18, 63]],
  // Norway / Sweden bump for recognizable fjord peninsula
  [[5, 59], [5, 62], [10, 65], [16, 69], [20, 69], [19, 62], [17, 57], [13, 55], [9, 57]],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 35], [3, 37], [10, 37], [11, 33], [20, 32], [25, 32],
    [32, 31], [35, 27], [38, 19], [43, 12], [51, 11], [48, 4], [41, -2], [40, -11],
    [35, -20], [31, -30], [24, -34], [18, -34], [15, -26], [12, -16], [12, -6],
    [9, 4], [2, 6], [-8, 5], [-13, 9],
  ],
  // Madagascar
  [[44, -25], [47, -15], [50, -13], [49, -21], [47, -25]],
  // North America
  [
    [-168, 66], [-156, 71], [-130, 70], [-100, 69], [-82, 63], [-64, 60], [-56, 52],
    [-64, 44], [-70, 41], [-76, 35], [-81, 25], [-84, 30], [-94, 29], [-97, 22],
    [-87, 21], [-83, 15], [-78, 9], [-82, 8], [-88, 13], [-96, 16], [-105, 20],
    [-112, 27], [-117, 32], [-124, 40], [-125, 49], [-138, 58], [-154, 59], [-164, 55],
  ],
  // Greenland
  [[-52, 60], [-42, 66], [-22, 74], [-22, 81], [-58, 81], [-68, 76], [-56, 66]],
  // South America
  [
    [-78, 9], [-72, 11], [-62, 10], [-50, 0], [-38, -4], [-35, -8], [-39, -18],
    [-44, -23], [-52, -33], [-62, -41], [-67, -54], [-73, -53], [-73, -40],
    [-71, -18], [-81, -5], [-79, 2],
  ],
  // Australia
  [
    [114, -22], [122, -18], [130, -12], [136, -12], [142, -11], [150, -21],
    [153, -28], [149, -37], [138, -35], [125, -34], [115, -34], [113, -26],
  ],
  // Japan
  [[130, 31], [135, 34], [141, 38], [145, 44], [140, 41], [136, 36]],
];

// Accurate simplified Poland polygon for highlighted glow inside Europe
const POLAND_POLY = [
  [14.2, 53.9], [16.5, 54.5], [18.6, 54.5], [20.5, 54.4], [22.8, 54.4],
  [23.9, 53.1], [23.5, 52.1], [24.1, 50.8], [22.6, 49.0], [19.9, 49.2],
  [17.6, 50.1], [14.8, 50.9], [14.1, 52.8],
];

const HUBS = [
  { lat: 51.92, lng: 4.48 },   // Rotterdam
  { lat: 51.51, lng: -0.13 },  // London
  { lat: 40.42, lng: -3.70 },  // Madrid
  { lat: 45.46, lng: 9.19 },   // Milan
  { lat: 59.33, lng: 18.07 },  // Stockholm
  { lat: 44.43, lng: 26.10 },  // Bucharest
  { lat: 41.01, lng: 28.98 },  // Istanbul
  { lat: 60.17, lng: 24.94 },  // Helsinki
];

function createEarthTexture() {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  const toXY = ([lng, lat]) => [((lng + 180) / 360) * W, ((90 - lat) / 180) * H];

  // Rich midnight-emerald ocean
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, H);
  oceanGrad.addColorStop(0, "#0A231D");
  oceanGrad.addColorStop(0.5, "#0D2B24");
  oceanGrad.addColorStop(1, "#081C17");
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural lat/lng graticule lines
  ctx.strokeStyle = "rgba(115, 228, 191, 0.085)";
  ctx.lineWidth = 0.8;
  for (let lat = -60; lat <= 60; lat += 30) {
    const [, y] = toXY([0, lat]);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  for (let lng = -150; lng <= 180; lng += 30) {
    const [x] = toXY([lng, 0]);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  // Crisp filled continents + subtle coastline stroke
  LAND_POLYGONS.forEach((poly) => {
    ctx.beginPath();
    poly.forEach((pt, idx) => {
      const [x, y] = toXY(pt);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = "#194C3E";
    ctx.fill();
    ctx.strokeStyle = "rgba(115, 228, 191, 0.34)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
  });

  // Subtle stippled micro-grid clipped onto landmasses for high-craft tech texture
  ctx.save();
  ctx.beginPath();
  LAND_POLYGONS.forEach((poly) => {
    poly.forEach((pt, idx) => {
      const [x, y] = toXY(pt);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
  });
  ctx.clip();
  ctx.fillStyle = "rgba(115, 228, 191, 0.16)";
  for (let y = 0; y < H; y += 6) {
    for (let x = 0; x < W; x += 6) {
      ctx.fillRect(x, y, 1.3, 1.3);
    }
  }
  ctx.restore();

  // Highlight Poland cleanly in luminous mint-emerald
  ctx.beginPath();
  POLAND_POLY.forEach((pt, idx) => {
    const [x, y] = toXY(pt);
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = "rgba(115, 228, 191, 0.42)";
  ctx.fill();
  ctx.strokeStyle = "#73E4BF";
  ctx.lineWidth = 1.6;
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Enhanced interactive 3D Globe with:
 * - Accurate equirectangular world continents + glowing Poland highlight (zero external fetches)
 * - Custom GLSL Fresnel atmospheric rim glow
 * - Sweeping 3D great-circle arcs + animated traveling light pulses from Gorzno, Poland
 * - Drag-to-spin with smooth inertia + bulletproof non-looping canvas sizing
 */
export function PolandHubVisual({ className = "" }) {
  const lang = useLang();
  const mountRef = useRef(null);
  const [fallback, setFallback] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setFallback(true));
      return;
    }

    let disposed = false;
    let rafId = 0;

    const width = Math.max(1, Math.round(container.clientWidth || 380));
    const height = Math.max(1, Math.round(container.clientHeight || 280));
    let lastW = width;
    let lastH = height;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);
    // Decouple canvas from layout flow so ResizeObserver can NEVER feedback-loop
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 0, 5.25);

    // Subtle studio lighting for velvety sphere shading
    scene.add(new THREE.AmbientLight(0xd9f5e8, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.9);
    keyLight.position.set(5, 4, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x73e4bf, 0.85);
    rimLight.position.set(-5, 2, -4);
    scene.add(rimLight);

    const geometriesToDispose = [];
    const materialsToDispose = [];

    const radius = 1.44;
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // High-resolution textured world sphere
    const earthTex = createEarthTexture();
    const sphereGeo = new THREE.SphereGeometry(radius, 64, 48);
    const sphereMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.72,
      metalness: 0.12,
    });
    globeGroup.add(new THREE.Mesh(sphereGeo, sphereMat));
    geometriesToDispose.push(sphereGeo);
    materialsToDispose.push(sphereMat);

    // GLSL Fresnel atmospheric rim glow halo
    const atmoGeo = new THREE.SphereGeometry(radius * 1.11, 48, 36);
    const atmoMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        glowColor: { value: new THREE.Color(0x73e4bf) },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(glowColor, intensity * 0.78);
        }
      `,
    });
    scene.add(new THREE.Mesh(atmoGeo, atmoMat));
    geometriesToDispose.push(atmoGeo);
    materialsToDispose.push(atmoMat);

    // Gorzno, Poland glowing beacon
    const poland = latLngToVec3(51.85, 21.65, radius + 0.015);
    const beaconGeo = new THREE.SphereGeometry(0.048, 18, 18);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.copy(poland);
    globeGroup.add(beacon);

    const pulseGeo = new THREE.RingGeometry(0.058, 0.082, 32);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: 0x73e4bf,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
    pulseRing.position.copy(poland);
    pulseRing.lookAt(poland.clone().multiplyScalar(2));
    globeGroup.add(pulseRing);

    geometriesToDispose.push(beaconGeo, pulseGeo);
    materialsToDispose.push(beaconMat, pulseMat);

    // Sweeping arcs & animated traveling pulses
    const arcMat = new THREE.LineBasicMaterial({
      color: 0x73e4bf,
      transparent: true,
      opacity: 0.52,
    });
    const hubGeo = new THREE.SphereGeometry(0.025, 10, 10);
    const hubMat = new THREE.MeshBasicMaterial({ color: 0x73e4bf });
    const pulseDotGeo = new THREE.SphereGeometry(0.028, 10, 10);
    const pulseDotMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    geometriesToDispose.push(hubGeo, pulseDotGeo);
    materialsToDispose.push(arcMat, hubMat, pulseDotMat);

    const routes = [];
    const pulses = [];

    HUBS.forEach((hub, idx) => {
      const target = latLngToVec3(hub.lat, hub.lng, radius + 0.012);
      const dist = poland.distanceTo(target);
      const mid = poland
        .clone()
        .add(target)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(radius + 0.14 + dist * 0.34);

      const curve = new THREE.QuadraticBezierCurve3(poland, mid, target);
      routes.push({ curve, offset: idx * 0.135 });

      const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
      geometriesToDispose.push(lineGeo);
      globeGroup.add(new THREE.Line(lineGeo, arcMat));

      const dot = new THREE.Mesh(hubGeo, hubMat);
      dot.position.copy(target);
      globeGroup.add(dot);

      const pDot = new THREE.Mesh(pulseDotGeo, pulseDotMat);
      pulses.push(pDot);
      globeGroup.add(pDot);
    });

    // Orient globe squarely on Europe / Poland
    const baseRotY = -Math.atan2(poland.x, poland.z) + 0.05;
    const baseRotX = 0.72;
    globeGroup.rotation.set(baseRotX, baseRotY, 0);

    // Drag-to-spin with smooth inertia
    const targetRot = { x: baseRotX, y: baseRotY };
    const currentRot = { x: baseRotX, y: baseRotY };
    let dragging = false;
    let lastPos = { x: 0, y: 0 };

    function onPointerDown(event) {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      dragging = true;
      setIsDragging(true);
      lastPos = { x: event.clientX, y: event.clientY };
      container.setPointerCapture?.(event.pointerId);
    }

    function onPointerMove(event) {
      if (!dragging) return;
      const dx = event.clientX - lastPos.x;
      const dy = event.clientY - lastPos.y;
      lastPos = { x: event.clientX, y: event.clientY };
      targetRot.y += dx * 0.008;
      targetRot.x = Math.max(-0.9, Math.min(1.25, targetRot.x + dy * 0.006));
    }

    function onPointerUp() {
      dragging = false;
      setIsDragging(false);
    }

    function onContextLost(event) {
      event.preventDefault();
      setFallback(true);
    }

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerUp);
    container.addEventListener("pointerleave", onPointerUp);
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.round(entry.contentRect.width));
        const h = Math.max(1, Math.round(entry.contentRect.height));
        if (w === lastW && h === lastH) continue;
        lastW = w;
        lastH = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    let isVisible = true;
    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    visObs.observe(container);

    routes.forEach(({ curve }, i) => {
      pulses[i].position.copy(curve.getPoint(0.5));
    });
    renderer.render(scene, camera);

    const clock = new THREE.Clock();
    function tick() {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (!isVisible) return;

      const t = clock.getElapsedTime();
      if (!dragging) {
        targetRot.y += 0.0012; // whisper-slow graceful spin
      }
      currentRot.x += (targetRot.x - currentRot.x) * 0.08;
      currentRot.y += (targetRot.y - currentRot.y) * 0.08;
      globeGroup.rotation.x = currentRot.x;
      globeGroup.rotation.y = currentRot.y;

      const phase = (t * 0.5) % 1;
      const s = 0.8 + phase * 1.9;
      pulseRing.scale.set(s, s, 1);
      pulseMat.opacity = Math.max(0, 0.78 * (1 - phase));

      routes.forEach(({ curve, offset }, i) => {
        const u = (t * 0.34 + offset) % 1;
        pulses[i].position.copy(curve.getPoint(u));
      });

      renderer.render(scene, camera);
    }

    if (!prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      visObs.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerUp);
      container.removeEventListener("pointerleave", onPointerUp);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      earthTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-[#1E473C] bg-gradient-to-br from-[#0F2C25] via-[#0C251F] to-[#081A15] text-white shadow-[0_20px_48px_-26px_rgba(12,37,31,0.55)] ${className}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
        <span className="inline-flex items-center gap-2 text-[0.6875rem] font-semibold tracking-[0.12em] text-mint uppercase">
          <span className="relative flex size-1.5" aria-hidden="true">
            <span className="vc-beacon-ring absolute inline-flex h-full w-full rounded-full bg-mint opacity-75" />
            <span className="relative inline-flex size-1.5 rounded-full bg-mint" />
          </span>
          {lang === "pl" ? "Planowana baza w UE" : "Planned EU base"}
        </span>
        <span className="text-[0.6875rem] text-white/45">
          {lang === "pl" ? "Przeciągnij, aby obrócić" : "Drag to rotate"}
        </span>
      </div>

      {fallback ? (
        <div className="flex h-[272px] items-center justify-center sm:h-[296px]">
          <div className="size-44 rounded-full border border-mint/35 bg-[#194C3E]/50" />
        </div>
      ) : (
        <div
          ref={mountRef}
          role="img"
          aria-label={
            lang === "pl"
              ? "Interaktywny globus 3D z zaznaczoną Polską i połączeniami w Europie."
              : "Interactive 3D globe highlighting Poland and European corridors."
          }
          className={`relative h-[272px] w-full touch-none overflow-hidden select-none sm:h-[296px] ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-3 text-xs">
        <span className="inline-flex items-center gap-2 font-semibold text-white">
          <span className="size-2 rounded-full bg-mint" aria-hidden="true" />
          {company.city}, {getLocalized(company.country, lang)}
        </span>
        <span className="tabular-nums text-[0.7rem] text-white/55">
          51.85° N · 21.65° E
        </span>
      </div>
    </div>
  );
}
