import StarBorder from "@/Components/ui/StarBorder/StarBorder";

/*
 * NexChain's public call-to-action button: a StarBorder tuned to the brand palette
 * (lavender #cbb2ff, sky blue #a5d7ff) so the travelling light matches the particle
 * backdrop. Pass `as={Link}` + `to`, or `as="a"` + `href`, to render a link.
 */
const VARIANTS = {
  primary: {
    color: "#e4d6ff",
    trailColor: "#a5d7ff",
    glow: 0.85,
    borderColor: "rgba(203, 178, 255, 0.38)",
    backgroundColor:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0) 55%), linear-gradient(110deg, #3d2a70, #23396a)",
    textColor: "#f9f5ff",
  },
  ghost: {
    color: "#a5d7ff",
    trailColor: "#cbb2ff",
    glow: 0.5,
    borderColor: "rgba(203, 178, 255, 0.2)",
    backgroundColor: "rgba(16, 13, 30, 0.82)",
    textColor: "#f3eefb",
  },
};

/**
 * `star` turns on StarBorder's travelling light. Only the navbar "Get started" uses it;
 * every other button keeps the same surface and border but stays still.
 */
export default function GlowButton({ variant = "primary", size = "md", block = false, star = false, className = "", style, children, ...props }) {
  const look = VARIANTS[variant] ?? VARIANTS.primary;
  const classes = ["glow-btn", `glow-btn-${variant}`, `glow-btn-${size}`, block && "glow-btn-block", className]
    .filter(Boolean)
    .join(" ");

  if (!star) {
    // Same look as StarBorder (its CSS draws the surface and border), without the light
    const { as: Component = "button", ...rest } = props;
    return (
      <Component
        className={`star-border ${classes}`}
        style={{
          "--star-border-radius": "12px",
          "--star-border-thickness": "1px",
          "--star-border-surface": look.backgroundColor,
          "--star-border-text": look.textColor,
          "--star-border-track": look.borderColor,
          ...style,
        }}
        {...(Component === "button" && rest.type === undefined ? { type: "button" } : null)}
        {...rest}
      >
        {children}
      </Component>
    );
  }

  return (
    <StarBorder
      duration={4}
      direction="clockwise"
      stars={1}
      trailLength={0.3}
      thickness={1}
      radius={12}
      hover="lap"
      sparkle={false}
      clickPulse
      theme="dark"
      {...look}
      className={classes}
      style={style}
      {...props}
    >
      {children}
    </StarBorder>
  );
}
