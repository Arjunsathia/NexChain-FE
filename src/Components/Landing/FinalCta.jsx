import { Link } from "react-router-dom";
import { ArrowUpRight, Compass, FlaskConical, Infinity as Repeat, ShieldCheck, Wallet } from "lucide-react";
import { MagnetButton, Reveal } from "./LandingMotion";
import PixelSurface from "./PixelSurface";

/* Final call to action: one glowing glass panel with a slowly turning gradient border. */

const perks = [
  { icon: Wallet, label: "Virtual funds only" },
  { icon: ShieldCheck, label: "No deposits, ever" },
  { icon: Repeat, label: "Practice as often as you like" },
];

export default function FinalCta({ authenticated, start, startDemo, demoLoading }) {
  return (
    <section className="nx-final" aria-labelledby="final-title">
      <div className="nx-container">
        <Reveal distance={60} stagger={0}>
          {/* Large panel: wider pixel spacing keeps the hover effect light */}
          <PixelSurface className="nx-final-panel" radius={32} gap={9}>
          <div className="nx-final-glow" aria-hidden="true" />
          <div className="nx-final-content">
            <span className="nx-eyebrow nx-final-kicker"><Compass size={15} aria-hidden="true" /> Your practice account</span>
            <h2 id="final-title">Put your first idea <span>to the test.</span></h2>
            <p className="nx-final-lede">
              {authenticated
                ? "Your workspace is ready. Pick up where you left off."
                : "Create an account to keep your watchlist and practice history, or jump straight into the demo."}
            </p>
            <div className="nx-final-actions">
              <MagnetButton as={Link} size="lg" to={start}>
                {authenticated ? "Open your workspace" : "Create an account"} <ArrowUpRight size={18} aria-hidden="true" />
              </MagnetButton>
              {!authenticated && (
                <MagnetButton size="lg" variant="ghost" onClick={startDemo} disabled={demoLoading}>
                  <FlaskConical size={17} aria-hidden="true" /> {demoLoading ? "Preparing demo…" : "Try the demo"}
                </MagnetButton>
              )}
            </div>
            <ul className="nx-final-perks" role="list">
              {perks.map(({ icon: Icon, label }) => (
                <li key={label}><Icon size={15} aria-hidden="true" /> {label}</li>
              ))}
            </ul>
          </div>
          </PixelSurface>
        </Reveal>
      </div>
    </section>
  );
}
