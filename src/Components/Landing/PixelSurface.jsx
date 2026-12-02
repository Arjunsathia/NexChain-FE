import { useEffect, useState } from "react";
import PixelCard from "@/Components/ui/PixelCard/PixelCard";

/*
 * React Bits PixelCard as NexChain's card surface, in the brand palette.
 * Layout and glass styling live in public.css (.nx-pixel) so it works on every
 * public page, including sign in.
 *
 * Intensity:
 *   "full": the spec's settings (gap 5, size 2, speed 35, spotlight/glow .5, opacity .35)
 *   "soft": lighter pixels, used for dense card grids and forms
 * On small screens every card drops one level lighter automatically.
 *
 * Performance: the pixel reveal is drawn in JavaScript, so it only plays on hover/tap
 * (one card at a time). The automatic intro on scroll is off by default: with a dozen
 * cards entering the screen it cost several seconds of script time per scroll.
 */
const COLORS = ["#cbb2ff", "#a5d7ff", "#f9f5ff"];

const LEVELS = {
  full: { gap: 5, pixelSize: 2, speed: 35, spotlight: 0.5, glow: 0.5, opacity: 0.35 },
  soft: { gap: 7, pixelSize: 1.6, speed: 25, spotlight: 0.3, glow: 0.28, opacity: 0.2 },
  faint: { gap: 9, pixelSize: 1.4, speed: 18, spotlight: 0.15, glow: 0.15, opacity: 0.12 },
};

const SMALL = "(max-width: 610px)";
const isSmall = () => typeof window !== "undefined" && (window.matchMedia?.(SMALL).matches ?? false);

function useSmallScreen() {
  const [small, setSmall] = useState(isSmall);
  useEffect(() => {
    const query = window.matchMedia?.(SMALL);
    if (!query) return undefined;
    const update = () => setSmall(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return small;
}

export default function PixelSurface({ className = "", radius = 24, intensity = "full", intro = false, children, ...props }) {
  const small = useSmallScreen();
  const level = small ? (intensity === "full" ? "soft" : "faint") : intensity;
  const look = LEVELS[level] ?? LEVELS.full;

  return (
    <PixelCard
      colors={COLORS}
      glowColor="#ad6dff"
      shape="square"
      origin="center"
      revealDuration={600}
      fade={0.7}
      trigger="hover"
      radius={radius}
      clickPulse
      intro={intro}
      theme="dark"
      noFocus
      {...look}
      className={`nx-pixel ${className}`.trim()}
      {...props}
    >
      {children}
    </PixelCard>
  );
}
