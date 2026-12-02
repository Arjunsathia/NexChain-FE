import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Activity, ArrowDown, ArrowUpRight, ShieldCheck, Zap } from "lucide-react";
import useDemoLogin from "@/hooks/useDemoLogin";
import LandingHeader from "./LandingHeader";
import HeroMark from "./HeroMark";
import { MagnetButton } from "./LandingMotion";
import SimulatorSection from "./SimulatorSection";
import WorkflowSection from "./WorkflowSection";
import LearningSection from "./LearningSection";
import FaqSection from "./FaqSection";
import FinalCta from "./FinalCta";
import LandingFooter from "./LandingFooter";
import "./landing.css";

/* Hero entrance is pure CSS (.nx-rise, staggered with --i): the first screen never
   waits for JavaScript animation libraries to become visible. */
const rise = (i) => ({ "--i": i });

export default function PublicLanding() {
  const authenticated = useSelector((state) => state.user.status === "authenticated");
  const { startDemo, loading: demoLoading } = useDemoLogin();
  const start = authenticated ? "/dashboard" : "/auth?mode=register";

  return (
    <div className="nx-landing" id="landing-top">
      <a className="nx-skip nx-button" href="#landing-main">Skip to content</a>
      <LandingHeader authenticated={authenticated} start={start} />

      <main id="landing-main" tabIndex={-1}>
        <section className="nx-hero" aria-labelledby="hero-title">
          <div className="nx-hero-aura" aria-hidden="true" />
          <div className="nx-container nx-hero-grid">
            <div className="nx-hero-copy">
              <span className="nx-eyebrow nx-hero-kicker nx-rise" style={rise(0)}><span aria-hidden="true" /> Crypto paper trading</span>
              <h1 id="hero-title" className="nx-rise" style={rise(1)}>Learn to trade crypto <span>by doing.</span></h1>
              <p className="nx-rise" style={rise(2)}>Practice with virtual funds, follow real market prices, and test your ideas in a trading simulator.</p>
              <div className="nx-actions nx-rise" style={rise(3)}>
                {authenticated ? (
                  <MagnetButton as={Link} size="lg" to={start}>Open your workspace <ArrowUpRight size={17} aria-hidden="true" /></MagnetButton>
                ) : (
                  <MagnetButton size="lg" onClick={startDemo} disabled={demoLoading}>
                    {demoLoading ? "Preparing demo…" : "Try the demo"} <ArrowUpRight size={17} aria-hidden="true" />
                  </MagnetButton>
                )}
                <MagnetButton as="a" size="lg" variant="ghost" href="#how-it-works">How it works <ArrowDown size={16} aria-hidden="true" /></MagnetButton>
              </div>
              <ul className="nx-hero-points nx-rise" style={rise(4)} role="list">
                <li><Activity size={15} aria-hidden="true" /> Live Binance prices</li>
                <li><ShieldCheck size={15} aria-hidden="true" /> Virtual funds, no real money</li>
                {!authenticated && <li><Zap size={15} aria-hidden="true" /> Demo needs no sign-up</li>}
              </ul>
            </div>
            <div className="nx-hero-visual nx-rise" style={rise(2)}>
              <div className="nx-hero-stage">
                {/* ₿: static mark first, electric (WebGL) version once the page is idle */}
                <HeroMark />
              </div>
            </div>
          </div>
        </section>

        <SimulatorSection />

        <WorkflowSection />

        <LearningSection />

        <FaqSection />

        <FinalCta authenticated={authenticated} start={start} startDemo={startDemo} demoLoading={demoLoading} />
      </main>

      <LandingFooter authenticated={authenticated} start={start} />
    </div>
  );
}
