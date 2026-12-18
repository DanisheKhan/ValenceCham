import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/**
 * Minimal 4-node diamond molecule visual echoing the Website Developer Brief hero geometry.
 * Adds gentle spring cursor-parallax and ambient valence drift; disables automatically
 * under prefers-reduced-motion.
 */
export function MoleculeVisual({ className = "" }) {
  const prefersReduced = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const parallaxX = useSpring(rawX, { stiffness: 120, damping: 22, mass: 0.6 });
  const parallaxY = useSpring(rawY, { stiffness: 120, damping: 22, mass: 0.6 });

  function handlePointerMove(event) {
    if (prefersReduced) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * 14);
    rawY.set(ny * 10);
  }

  function handlePointerLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  const nodePositions = [
    { cx: 70, cy: 140, r: 11, fill: "#73E4BF", delay: 0 },
    { cx: 190, cy: 64, r: 11, fill: "#0F6B4F", delay: 0.4 },
    { cx: 310, cy: 140, r: 11, fill: "#73E4BF", delay: 0.8 },
    { cx: 190, cy: 216, r: 11, fill: "#0F6B4F", delay: 1.2 },
  ];

  const driftTransition = (delay) =>
    prefersReduced
      ? undefined
      : {
          duration: 6,
          repeat: Infinity,
          repeatType: "mirror",
          ease: "easeInOut",
          delay,
        };

  return (
    <div
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative mx-auto flex w-full max-w-[390px] items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 380 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
      >
        {/* Outer subtle halo rings */}
        <motion.circle
          cx="190"
          cy="140"
          r="116"
          stroke="#CFEBDD"
          strokeWidth="1"
          strokeDasharray="4 6"
          animate={prefersReduced ? undefined : { rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: "190px 140px" }}
        />
        <circle
          cx="190"
          cy="140"
          r="78"
          fill="#F1FBF6"
          stroke="#D9F5E8"
          strokeWidth="1"
        />

        {/* Primary diamond lattice with spring pointer parallax */}
        <motion.g
          style={prefersReduced ? undefined : { x: parallaxX, y: parallaxY }}
        >
          <motion.g
            animate={prefersReduced ? undefined : { y: [0, -3, 0] }}
            transition={driftTransition(0)}
          >
            <line x1="70" y1="140" x2="190" y2="64" stroke="#73E4BF" strokeWidth="2.2" />
            <line x1="190" y1="64" x2="310" y2="140" stroke="#73E4BF" strokeWidth="2.2" />
            <line x1="310" y1="140" x2="190" y2="216" stroke="#73E4BF" strokeWidth="2.2" />
            <line x1="190" y1="216" x2="70" y2="140" stroke="#73E4BF" strokeWidth="2.2" />

            {/* Internal valence cross-bonds */}
            <line
              x1="190"
              y1="64"
              x2="190"
              y2="216"
              stroke="#0F6B4F"
              strokeOpacity="0.3"
              strokeWidth="1.5"
            />
            <line
              x1="70"
              y1="140"
              x2="310"
              y2="140"
              stroke="#0F6B4F"
              strokeOpacity="0.2"
              strokeWidth="1.2"
              strokeDasharray="3 4"
            />

            {/* Nodes */}
            {nodePositions.map((node) => (
              <g key={`${node.cx}-${node.cy}`}>
                <motion.circle
                  cx={node.cx}
                  cy={node.cy}
                  r={node.r + 7}
                  fill={node.fill}
                  fillOpacity="0.16"
                  animate={
                    prefersReduced
                      ? undefined
                      : { scale: [1, 1.18, 1], opacity: [0.65, 1, 0.65] }
                  }
                  transition={driftTransition(node.delay)}
                  style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
                />
                <motion.circle
                  cx={node.cx}
                  cy={node.cy}
                  r={node.r}
                  fill={node.fill}
                  animate={prefersReduced ? undefined : { scale: [1, 1.07, 1] }}
                  transition={driftTransition(node.delay)}
                  style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
                />
              </g>
            ))}
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
}
