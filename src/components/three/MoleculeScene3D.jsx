import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { parseSdf } from "@/lib/parseSdf";
import { MoleculeVisual } from "@/components/ui/MoleculeVisual";

gsap.registerPlugin(ScrollTrigger);

/**
 * Renders the downloaded public-domain NIH PubChem 3D adamantane conformer
 * (/models/adamantane.sdf, CID 9238) with Three.js PBR studio lighting
 * and GSAP ScrollTrigger scroll-driven rotation & parallax.
 * Falls back gracefully to the 2D geometric mark if WebGL is unavailable.
 */
export function MoleculeScene3D({ triggerRef, className = "" }) {
  const containerRef = useRef(null);
  const [fallback, setFallback] = useState(false);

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
      queueMicrotask(() => setFallback(true));
      return;
    }

    let disposed = false;
    let rafId = 0;
    let envRT;
    let scrollTween;
    let resizeObserver;

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 520;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Soft studio HDR environment reflections (built into Three.js addons)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0, 9.8);

    // Three-point clean light-studio lighting
    const ambient = new THREE.AmbientLight(0xf1fbf6, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x73e4bf, 0.9);
    rimLight.position.set(-7, -3, -5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xd9f5e8, 0.6);
    fillLight.position.set(-4, 5, 4);
    scene.add(fillLight);

    // Outer group receives pointer inertia + idle drift; inner group receives GSAP scroll
    const pointerGroup = new THREE.Group();
    const scrollGroup = new THREE.Group();
    pointerGroup.add(scrollGroup);
    scene.add(pointerGroup);

    const geometriesToDispose = [];
    const materialsToDispose = [];

    const carbonGeo = new THREE.SphereGeometry(0.42, 48, 48);
    const hydrogenGeo = new THREE.SphereGeometry(0.24, 36, 36);
    const bondGeo = new THREE.CylinderGeometry(0.085, 0.085, 1, 24);
    geometriesToDispose.push(carbonGeo, hydrogenGeo, bondGeo);

    // Deep glossy ceramic emerald for carbon backbone
    const carbonMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f6b4f,
      roughness: 0.18,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.15,
    });

    // Luminous mint frosted pearl for hydrogen atoms
    const hydrogenMat = new THREE.MeshPhysicalMaterial({
      color: 0x73e4bf,
      roughness: 0.24,
      metalness: 0.05,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.05,
    });

    // Brushed satin sage-silver covalent bond cylinders
    const bondMat = new THREE.MeshStandardMaterial({
      color: 0xc2dfd2,
      roughness: 0.34,
      metalness: 0.28,
      envMapIntensity: 0.95,
    });

    materialsToDispose.push(carbonMat, hydrogenMat, bondMat);

    // Pointer-follow target (subtle damping)
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    function handlePointerMove(event) {
      if (prefersReduced) return;
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      pointerTarget.y = nx * 0.42;
      pointerTarget.x = ny * 0.28;
    }

    function handleContextLost(event) {
      event.preventDefault();
      setFallback(true);
    }

    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const upVec = new THREE.Vector3(0, 1, 0);

    fetch("/models/adamantane.sdf")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((sdfText) => {
        if (disposed) return;
        const { atoms, bonds } = parseSdf(sdfText);

        const atomPositions = atoms.map(
          (a) => new THREE.Vector3(a.x, a.y, a.z),
        );

        atoms.forEach((atom, i) => {
          const isCarbon = atom.element === "C";
          const mesh = new THREE.Mesh(
            isCarbon ? carbonGeo : hydrogenGeo,
            isCarbon ? carbonMat : hydrogenMat,
          );
          mesh.position.copy(atomPositions[i]);
          scrollGroup.add(mesh);
        });

        bonds.forEach(({ from, to }) => {
          const start = atomPositions[from];
          const end = atomPositions[to];
          const dir = new THREE.Vector3().subVectors(end, start);
          const len = dir.length();
          if (len < 0.001) return;

          const bond = new THREE.Mesh(bondGeo, bondMat);
          bond.scale.set(1, len, 1);
          bond.position.copy(start).add(end).multiplyScalar(0.5);
          bond.quaternion.setFromUnitVectors(upVec, dir.clone().normalize());
          scrollGroup.add(bond);
        });

        // Initial graceful 3/4 orientation
        scrollGroup.rotation.set(0.32, -0.45, 0.12);
        renderer.render(scene, camera);

        // GSAP ScrollTrigger — molecule revolves and tilts seamlessly with page scroll
        if (!prefersReduced) {
          const triggerEl = triggerRef?.current ?? container;
          scrollTween = gsap.to(scrollGroup.rotation, {
            y: Math.PI * 1.45,
            x: 0.92,
            z: 0.34,
            ease: "none",
            scrollTrigger: {
              trigger: triggerEl,
              start: "top top",
              end: "bottom top",
              scrub: 1.5,
            },
          });
        }
      })
      .catch(() => {
        if (!disposed) setFallback(true);
      });

    // Resize handling
    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (prefersReduced) renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    // Smooth damped render loop (idle drift + subtle pointer follow)
    let isVisible = true;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    visibilityObserver.observe(container);

    const clock = new THREE.Clock();
    function tick() {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.045;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.045;

      // Whisper-slow organic idle float & rotation
      pointerGroup.rotation.x = pointerCurrent.x + Math.sin(elapsed * 0.42) * 0.06;
      pointerGroup.rotation.y = pointerCurrent.y + elapsed * 0.14;
      pointerGroup.position.y = Math.sin(elapsed * 0.65) * 0.1;

      renderer.render(scene, camera);
    }

    if (!prefersReduced) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      scrollTween?.scrollTrigger?.kill();
      scrollTween?.kill();
      resizeObserver?.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      envRT?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [triggerRef]);

  if (fallback) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <MoleculeVisual compact className="h-48 w-64" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative h-[320px] w-full sm:h-[400px] lg:h-[520px] ${className}`}
    />
  );
}
