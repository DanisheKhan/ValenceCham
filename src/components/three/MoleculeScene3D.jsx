import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RotateCcw } from "lucide-react";
import { parseSdf } from "@/lib/parseSdf";
import { useLang } from "@/i18n";
import { MoleculeVisual } from "@/components/ui/MoleculeVisual";
import { cn } from "@/lib/utils";

const ELEMENT_META = {
  C: { pl: "Węgiel · szkielet organiczny", en: "Carbon · organic backbone" },
  H: { pl: "Wodór · atom terminalny", en: "Hydrogen · terminal atom" },
};

/**
 * Interactive 3D studio stage featuring the public-domain NIH PubChem
 * adamantane conformer (/models/adamantane.sdf, CID 9238):
 * - Drag-to-orbit with smooth inertia damping + reset button
 * - Raycast hover tooltips inspecting atoms
 * - Lightweight passive scroll-driven rotation (no GSAP dependency)
 * - Visibility-aware rAF pause & WebGL fallback
 */
export function MoleculeScene3D({ triggerRef, className = "", onReady }) {
  const lang = useLang();
  const containerRef = useRef(null);
  const resetViewRef = useRef(null);
  const onReadyRef = useRef(onReady);
  const readyFiredRef = useRef(false);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  const notifyReady = useCallback(() => {
    if (readyFiredRef.current) return;
    readyFiredRef.current = true;
    onReadyRef.current?.();
  }, []);

  const [fallback, setFallback] = useState(false);
  const [hoveredAtom, setHoveredAtom] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [userRotated, setUserRotated] = useState(false);

  const handleReset = useCallback(() => {
    setUserRotated(false);
    resetViewRef.current?.();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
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
      queueMicrotask(() => {
        setFallback(true);
        notifyReady();
      });
      return;
    }

    let disposed = false;
    let rafId = 0;
    let envRT;
    let resizeObserver;
    let scrollTargetProgress = 0;
    let scrollCurrentProgress = 0;
    const baseScrollRot = { x: 0.32, y: -0.45, z: 0.12 };
    const endScrollRot = { x: 0.92, y: Math.PI * 1.45, z: 0.34 };

    const width = Math.max(1, Math.round(container.clientWidth || 520));
    const height = Math.max(1, Math.round(container.clientHeight || 500));
    let lastW = width;
    let lastH = height;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0, 9.8);

    // Three-point studio lighting
    scene.add(new THREE.AmbientLight(0xf1fbf6, 0.72));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.38);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x73e4bf, 0.92);
    rimLight.position.set(-7, -3, -5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xd9f5e8, 0.62);
    fillLight.position.set(-4, 5, 4);
    scene.add(fillLight);

    // Nested groups: user orbit -> pointer parallax/idle -> GSAP scroll
    const orbitGroup = new THREE.Group();
    const pointerGroup = new THREE.Group();
    const scrollGroup = new THREE.Group();
    pointerGroup.add(scrollGroup);
    orbitGroup.add(pointerGroup);
    scene.add(orbitGroup);

    // Shared ceramic-emerald + mint-pearl + satin-silver PBR materials
    const carbonGeo = new THREE.SphereGeometry(0.42, 42, 42);
    const hydrogenGeo = new THREE.SphereGeometry(0.24, 32, 32);
    const bondGeo = new THREE.CylinderGeometry(0.085, 0.085, 1, 20);

    const carbonMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f6b4f,
      roughness: 0.18,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.18,
    });

    const hydrogenMat = new THREE.MeshPhysicalMaterial({
      color: 0x73e4bf,
      roughness: 0.24,
      metalness: 0.05,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.05,
    });

    const bondMat = new THREE.MeshStandardMaterial({
      color: 0xc2dfd2,
      roughness: 0.34,
      metalness: 0.28,
      envMapIntensity: 0.95,
    });

    const geometriesToDispose = [carbonGeo, hydrogenGeo, bondGeo];
    const materialsToDispose = [carbonMat, hydrogenMat, bondMat];

    const atomMeshes = [];
    const upVec = new THREE.Vector3(0, 1, 0);

    function populateModel({ atoms, bonds }) {
      const positions = atoms.map((a) => new THREE.Vector3(a.x, a.y, a.z));

      atoms.forEach((atom, i) => {
        const isCarbon = atom.element === "C";
        const mesh = new THREE.Mesh(
          isCarbon ? carbonGeo : hydrogenGeo,
          isCarbon ? carbonMat : hydrogenMat,
        );
        mesh.position.copy(positions[i]);
        mesh.userData = { element: atom.element };
        scrollGroup.add(mesh);
        atomMeshes.push(mesh);
      });

      bonds.forEach(({ from, to }) => {
        const start = positions[from];
        const end = positions[to];
        const dir = new THREE.Vector3().subVectors(end, start);
        const len = dir.length();
        if (len < 0.001) return;

        const bond = new THREE.Mesh(bondGeo, bondMat);
        bond.scale.set(1, len, 1);
        bond.position.copy(start).add(end).multiplyScalar(0.5);
        bond.quaternion.setFromUnitVectors(upVec, dir.clone().normalize());
        scrollGroup.add(bond);
      });

      scrollGroup.rotation.set(baseScrollRot.x, baseScrollRot.y, baseScrollRot.z);
      renderer.render(scene, camera);
      // Notify parent after the first GPU frame is queued to paint
      requestAnimationFrame(() => {
        if (!disposed) notifyReady();
      });
    }

    function updateScrollProgress() {
      if (prefersReduced) return;
      const triggerEl = triggerRef?.current ?? container;
      const rect = triggerEl.getBoundingClientRect();
      const total = Math.max(1, rect.height);
      const raw = Math.min(1, Math.max(0, -rect.top / total));
      scrollTargetProgress = raw;
    }

    if (!prefersReduced) {
      updateScrollProgress();
      window.addEventListener("scroll", updateScrollProgress, { passive: true });
    }

    fetch("/models/adamantane.sdf")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => {
        if (disposed) return;
        populateModel(parseSdf(text));
      })
      .catch(() => {
        if (!disposed) {
          setFallback(true);
          notifyReady();
        }
      });

    // Orbit drag state with inertia
    const orbitTarget = { x: 0, y: 0 };
    const orbitCurrent = { x: 0, y: 0 };
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    let dragging = false;
    let dragPointerType = "mouse";
    let dragMoved = false;
    let startPointer = { x: 0, y: 0 };
    let lastPointer = { x: 0, y: 0 };

    resetViewRef.current = () => {
      orbitTarget.x = 0;
      orbitTarget.y = 0;
    };

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    function updateTooltip(event) {
      if (dragging) {
        setHoveredAtom(null);
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(atomMeshes, false);
      if (hits.length > 0) {
        const el = hits[0].object.userData?.element;
        if (el) {
          setHoveredAtom({
            element: el,
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
          });
          return;
        }
      }
      setHoveredAtom(null);
    }

    function onPointerDown(event) {
      if (event.button !== 0 && event.pointerType === "mouse") return;
      dragging = true;
      dragPointerType = event.pointerType || "mouse";
      dragMoved = dragPointerType === "mouse";
      startPointer = { x: event.clientX, y: event.clientY };
      setIsDragging(dragPointerType === "mouse");
      setHoveredAtom(null);
      lastPointer = { x: event.clientX, y: event.clientY };
      if (dragPointerType === "mouse") {
        renderer.domElement.setPointerCapture?.(event.pointerId);
      }
    }

    function onPointerMove(event) {
      const rect = renderer.domElement.getBoundingClientRect();
      if (dragging) {
        if (!dragMoved && dragPointerType !== "mouse") {
          const totalDx = Math.abs(event.clientX - startPointer.x);
          const totalDy = Math.abs(event.clientY - startPointer.y);
          if (totalDx < 6 && totalDy < 6) return;
          if (totalDy > totalDx) {
            dragging = false;
            setIsDragging(false);
            return;
          }
          dragMoved = true;
          setIsDragging(true);
        }
        const dx = event.clientX - lastPointer.x;
        const dy = event.clientY - lastPointer.y;
        lastPointer = { x: event.clientX, y: event.clientY };
        orbitTarget.y += dx * 0.0085;
        orbitTarget.x = Math.max(-1.25, Math.min(1.25, orbitTarget.x + dy * 0.0075));
        setUserRotated(true);
        return;
      }

      if (!prefersReduced && rect.width > 0 && rect.height > 0) {
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        pointerTarget.y = nx * 0.42;
        pointerTarget.x = ny * 0.28;
      }
      updateTooltip(event);
    }

    function onPointerUp() {
      dragging = false;
      setIsDragging(false);
    }

    function onPointerLeave() {
      dragging = false;
      setIsDragging(false);
      setHoveredAtom(null);
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    }

    function onContextLost(event) {
      event.preventDefault();
      setFallback(true);
      notifyReady();
    }

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointercancel", onPointerUp);
    dom.addEventListener("pointerleave", onPointerLeave);
    dom.addEventListener("webglcontextlost", onContextLost);

    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.round(entry.contentRect.width));
        const h = Math.max(1, Math.round(entry.contentRect.height));
        if (w === lastW && h === lastH) continue;
        lastW = w;
        lastH = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        if (prefersReduced) renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    let isVisible = true;
    let isTabActive = !document.hidden;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    visibilityObserver.observe(container);

    function onVisibilityChange() {
      isTabActive = !document.hidden;
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    const timer = new THREE.Timer();
    timer.connect(document);

    function tick(timestamp) {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (!isVisible || !isTabActive) return;

      timer.update(timestamp);
      const elapsed = timer.getElapsed();
      orbitCurrent.x += (orbitTarget.x - orbitCurrent.x) * 0.08;
      orbitCurrent.y += (orbitTarget.y - orbitCurrent.y) * 0.08;
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.04;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.04;
      scrollCurrentProgress += (scrollTargetProgress - scrollCurrentProgress) * 0.06;

      orbitGroup.rotation.x = orbitCurrent.x;
      orbitGroup.rotation.y = orbitCurrent.y;

      scrollGroup.rotation.x =
        baseScrollRot.x + (endScrollRot.x - baseScrollRot.x) * scrollCurrentProgress;
      scrollGroup.rotation.y =
        baseScrollRot.y + (endScrollRot.y - baseScrollRot.y) * scrollCurrentProgress;
      scrollGroup.rotation.z =
        baseScrollRot.z + (endScrollRot.z - baseScrollRot.z) * scrollCurrentProgress;

      pointerGroup.rotation.x = pointerCurrent.x + Math.sin(elapsed * 0.28) * 0.04;
      pointerGroup.rotation.y = pointerCurrent.y + elapsed * 0.085;
      pointerGroup.position.y = Math.sin(elapsed * 0.45) * 0.06;

      renderer.render(scene, camera);
    }

    if (!prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      timer.disconnect();
      timer.dispose();
      window.removeEventListener("scroll", updateScrollProgress);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver?.disconnect();
      visibilityObserver.disconnect();
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointercancel", onPointerUp);
      dom.removeEventListener("pointerleave", onPointerLeave);
      dom.removeEventListener("webglcontextlost", onContextLost);
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      envRT?.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, [triggerRef, notifyReady]);

  if (fallback) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <MoleculeVisual compact className="h-48 w-64" />
      </div>
    );
  }

  return (
    <div className={cn("relative flex flex-col items-center", className)}>
      <div
        ref={containerRef}
        role="img"
        aria-label={
          lang === "pl"
            ? "Interaktywny model 3D cząsteczki adamantanu. Przeciągnij, aby obrócić."
            : "Interactive 3D adamantane molecule model. Drag to rotate."
        }
        className={cn(
          "relative h-[clamp(176px,27svh,248px)] w-full touch-pan-y select-none sm:h-[310px] lg:h-[500px] lg:touch-none",
          isDragging ? "cursor-grabbing" : "cursor-grab",
        )}
      >
        {/* Raycast atom hover tooltip */}
        {hoveredAtom && (
          <div
            style={{
              left: `clamp(12px, ${hoveredAtom.x + 14}px, calc(100% - 170px))`,
              top: Math.max(8, hoveredAtom.y - 38),
            }}
            className="pointer-events-none absolute z-20 flex items-center gap-2 rounded-full border border-border bg-white/92 px-3 py-1 text-[0.6875rem] shadow-[0_8px_24px_-12px_rgba(18,51,43,0.28)] backdrop-blur-sm"
          >
            <span className="inline-flex size-5 items-center justify-center rounded-full bg-green-700 text-[0.625rem] font-bold text-white">
              {hoveredAtom.element}
            </span>
            <span className="font-medium whitespace-nowrap text-green-900">
              {ELEMENT_META[hoveredAtom.element]?.[lang] ?? hoveredAtom.element}
            </span>
          </div>
        )}

        {/* Quiet reset orbit button when rotated */}
        {userRotated && (
          <button
            type="button"
            onClick={handleReset}
            aria-label={lang === "pl" ? "Resetuj widok" : "Reset view"}
            className="absolute top-3 right-3 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-white/90 px-3 py-1.5 text-[0.7rem] font-medium text-green-900 shadow-sm backdrop-blur-sm transition-colors hover:border-green-700 hover:text-green-700"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>{lang === "pl" ? "Reset" : "Reset"}</span>
          </button>
        )}
      </div>

      <p className="mt-0.5 text-center text-[0.65rem] tracking-[0.03em] text-brand-muted/80 lg:mt-1 lg:text-[0.7rem] lg:tracking-normal">
        <span className="font-semibold text-green-700">C₁₀H₁₆</span>
        {" · "}
        {lang === "pl"
          ? "Adamantan · przeciągnij, aby obrócić"
          : "Adamantane · drag to rotate"}
      </p>
    </div>
  );
}

