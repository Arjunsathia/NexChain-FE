import AnimatedContent from "@/Components/ui/AnimatedContent/AnimatedContent";
import Magnet from "@/Components/ui/Magnet/Magnet";
import GlowButton from "./GlowButton";

/*
 * Landing-page motion kit. Every new section or card layout should use these so the
 * page keeps one feel:
 *   <Reveal>          scroll-in for a block (children animate in turn when stagger > 0)
 *   <MagnetButton>    GlowButton that is pulled toward the pointer (desktop only)
 */

/** React Bits AnimatedContent with NexChain's defaults (the values from the design spec). */
export function Reveal({ children, ...props }) {
  return (
    <AnimatedContent
      distance={100}
      direction="vertical"
      duration={0.8}
      ease="power3.out"
      blur={0}
      stagger={0.08}
      threshold={0.1}
      {...props}
    >
      {children}
    </AnimatedContent>
  );
}

/**
 * GlowButton inside a React Bits Magnet. `block` buttons fill their row (the wrapper
 * grows too). Touch devices never trigger the magnet, so phones get a normal button.
 */
export function MagnetButton({ padding = 100, magnetStrength = 2, block = false, magnetClassName = "", ...buttonProps }) {
  return (
    <Magnet
      padding={padding}
      magnetStrength={magnetStrength}
      wrapperClassName={`nx-magnet${block ? " nx-magnet-block" : ""}${magnetClassName ? ` ${magnetClassName}` : ""}`}
      innerClassName="nx-magnet-inner"
    >
      <GlowButton block={block} {...buttonProps} />
    </Magnet>
  );
}
