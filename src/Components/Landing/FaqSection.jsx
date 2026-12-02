import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, MessageCircleQuestion, Plus } from "lucide-react";
import { Reveal } from "./LandingMotion";
import PixelSurface from "./PixelSurface";
import { trackSpotlight } from "./spotlight";

/* 04 / FAQ: sticky intro on the left, numbered glass accordion on the right.
   Exactly one answer is open at a time (see FaqSection below). */

const faqs = [
  ["What is paper trading?", "Paper trading lets you practice buying and selling crypto using virtual funds. NexChain uses market prices to run the simulation. Simulated fills can differ from live execution."],
  ["What’s the difference between the demo and an account?", "The demo opens a temporary workspace without registration and expires after 24 hours. Create an account to keep your watchlist and practice history across sessions."],
  ["Where do prices come from?", "NexChain uses Binance market data. Prices can be delayed or unavailable if the provider connection is interrupted."],
  ["Can I deposit or withdraw money?", "NexChain uses virtual funds for simulated orders. There are no deposits, withdrawals, or real-money trades."],
];

/** One answer is always open. React owns which one: opening another question closes
    the current one, and the open question is marked aria-disabled (activating it does
    nothing), so assistive tech doesn't announce a toggle that won't collapse. */
export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);
  const choose = (index) => (event) => {
    event.preventDefault();
    setOpenIndex(index);
  };

  return (
    <section className="nx-faq" id="faq" aria-labelledby="faq-title">
      <div className="nx-container nx-section nx-faq-layout">
        <Reveal className="nx-faq-aside">
          <span className="nx-eyebrow">04 / FAQ</span>
          <h2 id="faq-title">Before <span>you start.</span></h2>
          <p className="nx-faq-lede">Quick answers about the simulator, the demo, and where the prices come from.</p>
          <div className="nx-sim-card nx-faq-help" onPointerMove={trackSpotlight}>
            <span className="nx-sim-icon"><MessageCircleQuestion size={20} aria-hidden="true" /></span>
            <div>
              <strong>Still curious?</strong>
              <p>The learning hub explains orders, charts, and risk step by step.</p>
            </div>
            <Link to="/public-learning" className="nx-faq-help-link">Visit the learning hub <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </Reveal>

        <Reveal className="nx-faq-list" distance={60} stagger={0.1}>
          {faqs.map(([question, answer], index) => (
            <PixelSurface key={question} className="nx-faq-card" radius={18}>
            <details className="nx-faq-item" open={openIndex === index}>
              <summary onClick={choose(index)} aria-disabled={openIndex === index || undefined}>
                <span className="nx-faq-num" aria-hidden="true">0{index + 1}</span>
                <span className="nx-faq-question">{question}</span>
                <span className="nx-faq-icon" aria-hidden="true"><Plus size={16} /></span>
              </summary>
              <p>{answer}</p>
            </details>
            </PixelSurface>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
