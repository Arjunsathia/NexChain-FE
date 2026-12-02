import { ChartLine, CircleCheck, Crosshair, NotebookPen, Search } from "lucide-react";
import { Reveal } from "./LandingMotion";
import PixelSurface from "./PixelSurface";

/* 02 / How it works: three steps on a glowing timeline. Each step has a numbered node
   on the track and a glass card with a small illustration (decorative, no live data). */

const pairs = ["BTC/USDT", "ETH/USDT", "SOL/USDT"];

const steps = [
  {
    icon: Search,
    title: "Pick a market",
    description: "Open the demo or create an account. Choose a crypto pair you want to follow.",
    visual: (
      <div className="nx-flow-pairs">
        {pairs.map((pair, i) => <span key={pair} className={i === 0 ? "is-active" : ""}>{pair}</span>)}
      </div>
    ),
  },
  {
    icon: Crosshair,
    title: "Place a practice order",
    description: "Decide when you want to enter or exit. Use virtual funds to put your idea to the test.",
    visual: (
      <div className="nx-flow-ticket">
        <div className="nx-flow-side"><span className="is-buy">Buy</span><span>Sell</span></div>
        <div className="nx-flow-field"><small>Type</small><strong>Limit</strong></div>
        <div className="nx-flow-field"><small>Funds</small><strong>Virtual</strong></div>
      </div>
    ),
  },
  {
    icon: ChartLine,
    title: "Review the outcome",
    description: "Check what filled, revisit your reasoning, and adjust your next trade.",
    visual: (
      <ul className="nx-flow-checks">
        <li><CircleCheck size={15} /> Order filled</li>
        <li><NotebookPen size={15} /> Reasoning noted</li>
      </ul>
    ),
  },
];

export default function WorkflowSection() {
  return (
    <section className="nx-flow-section" id="how-it-works" aria-labelledby="workflow-title">
      <div className="nx-container nx-section">
        <Reveal className="nx-flow-header">
          <span className="nx-eyebrow">02 / How it works</span>
          <h2 id="workflow-title">Your first <span>practice trade.</span></h2>
          <p className="nx-flow-lede">Three steps from idea to outcome, all with virtual funds.</p>
        </Reveal>

        <div className="nx-flow">
          {/* The track and the light that travels along it */}
          <div className="nx-flow-track" aria-hidden="true"><i /></div>
          <Reveal as="ol" className="nx-flow-steps" role="list" distance={60} stagger={0.12}>
            {steps.map(({ icon: Icon, title, description, visual }, index) => (
              <li key={title} className="nx-flow-step">
                <span className="nx-flow-node" aria-hidden="true">0{index + 1}</span>
                <PixelSurface className="nx-flow-card">
                  <div className="nx-sim-card-head">
                    <span className="nx-sim-icon"><Icon size={20} aria-hidden="true" /></span>
                    <span className="nx-sim-index">Step {index + 1}</span>
                  </div>
                  <div className="nx-flow-visual" aria-hidden="true">{visual}</div>
                  <div className="nx-sim-copy">
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </PixelSurface>
              </li>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
