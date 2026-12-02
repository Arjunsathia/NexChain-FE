import { Component, useEffect, useRef, useState } from "react";
import ElectricLogo from "@/Components/ui/ElectricLogo/ElectricLogo";
import bitcoinSymbol from "@/assets/Img/bitcoin-symbol.svg";
import { afterFirstPaint, isLowPower } from "@/utils/afterFirstPaint";

/*
 * The hero ₿.
 * 1. A static, outlined ₿ (plain SVG) paints immediately and is the permanent fallback.
 * 2. Once the page has painted and the browser is idle, the animated ElectricLogo
 *    (WebGL2) is mounted on top and the static mark fades out when its first frame draws.
 * The animated version is skipped when WebGL2 is unavailable, when the user prefers
 * reduced motion, on Save-Data connections and on very low-core devices. If it fails
 * at any point, the static mark simply stays.
 */

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

function canAnimate() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  if (isLowPower()) return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Keeps a WebGL failure inside the hero (the static mark stays visible). */
class LogoBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError?.();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Static ₿: tight viewBox around the rotated glyph so it lines up with the traced logo. */
function StaticMark() {
  return (
    <svg className="nx-hero-mark-static" viewBox="5.5 2.1 118.3 162.5" aria-hidden="true">
      <g transform="rotate(14 60 85)" strokeLinejoin="round">
        <path className="nx-mark-tick" d="M34 6H48V36H34ZM58 6H72V36H58ZM34 132H48V164H34ZM58 132H72V164H58Z" />
        <path
          className="nx-mark-body"
          fillRule="evenodd"
          d="M18 26H70C92 26 105 38 105 55C105 67 98 75 89 79C102 83 111 94 111 110C111 129 97 142 75 142H18ZM42 46V72H68C77 72 82 67 82 59C82 51 77 46 68 46ZM42 91V122H72C82 122 88 116 88 106.5C88 97 82 91 72 91Z"
        />
      </g>
    </svg>
  );
}

export default function HeroMark() {
  const [animate, setAnimate] = useState(false);
  const [live, setLive] = useState(false);
  const liveRef = useRef(false);
  const [interactive] = useState(() => typeof window !== "undefined" && (window.matchMedia?.(FINE_POINTER).matches ?? true));

  useEffect(() => {
    if (!canAnimate()) return undefined;
    return afterFirstPaint(() => setAnimate(true));
  }, []);

  const onFirstFrame = () => {
    if (liveRef.current) return;
    liveRef.current = true;
    setLive(true);
  };
  const giveUp = () => {
    setAnimate(false);
    setLive(false);
  };

  return (
    <div className={`nx-hero-logo${live ? " is-live" : ""}`}>
      <StaticMark />
      {animate && (
        <LogoBoundary onError={giveUp}>
          <ElectricLogo
            src={bitcoinSymbol}
            color="#ecc7ff"
            glowColor="#ad6dff"
            scale={0.66}
            strands={4}
            bend={0.6}
            crackle={1.5}
            arcs={1}
            speed={2.5}
            interactive={interactive}
            intensity={1}
            glow={0.45}
            thickness={1.5}
            flicker={0.6}
            fill={0}
            cursorIntensity={0.75}
            cursorRadius={100}
            onRender={onFirstFrame}
            onUnsupported={giveUp}
          />
        </LogoBoundary>
      )}
    </div>
  );
}
