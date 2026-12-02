import { useEffect, useState } from "react";
import Particles from "@/Components/ui/Particles/Particles";
import { afterFirstPaint, isLowPower } from "@/utils/afterFirstPaint";

/* Brand palette: lavender accent, sky blue, and near-white (see landing.css --nx-*) */
const COLORS = ["#cbb2ff", "#a5d7ff", "#f9f5ff"];

/* Full-screen canvas: 1.5x is visually identical for soft dots and much cheaper on 3x phones */
const PIXEL_RATIO = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;

/* Mouse/trackpad only. On touch screens a tap would set off the click ripple and
   shift the field (parallax), which reads as a flash in the background. */
const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const hasFinePointer = () => typeof window !== "undefined" && (window.matchMedia?.(FINE_POINTER).matches ?? true);

/**
 * Fixed, full-viewport particle field behind every public page (landing, sign in,
 * register, password reset). Mounted once in AnimatedLayout so it keeps running
 * when the user moves between those pages, without replaying its intro.
 */
export default function ParticleBackdrop() {
  const [interactive, setInteractive] = useState(hasFinePointer);
  // The gradient backdrop paints at once; the WebGL field starts after first paint
  const [ready, setReady] = useState(false);
  const [count] = useState(() => (isLowPower() ? 110 : 200));

  useEffect(() => afterFirstPaint(() => setReady(true), 1200), []);

  useEffect(() => {
    const query = window.matchMedia?.(FINE_POINTER);
    if (!query) return undefined;
    const update = () => setInteractive(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <div className="public-backdrop" aria-hidden="true">
      {ready && <Particles
        className="public-backdrop-particles"
        particleColors={COLORS}
        particleCount={count}
        pixelRatio={PIXEL_RATIO}
        particleSpread={10}
        speed={0.1}
        particleBaseSize={100}
        glow={0.5}
        twinkle={0.3}
        moveParticlesOnHover={interactive}
        hoverEffect="parallax"
        sizeRandomness={1}
        shape="circle"
        depthOfField={0}
        connections={false}
        connectionDistance={110}
        particleHoverFactor={1}
        hoverRadius={140}
        drift="none"
        driftSpeed={1}
        alphaParticles={false}
        disableRotation={false}
        cameraDistance={20}
        variation={0}
        opacity={1}
        clickBurst={interactive}
        intro
        lightMode={false}
      />}
    </div>
  );
}
