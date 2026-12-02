import { ArrowLeftRight, BellRing, Layers3, Radar } from "lucide-react";
import { Reveal } from "./LandingMotion";
import PixelSurface from "./PixelSurface";

/* 01 / The simulator: bento grid of glass cards. Each card has a small illustration
   (decorative, no live values) and a light that follows the pointer. */

const spark = {
  up: "M0 22 L10 18 L18 20 L27 12 L36 15 L45 8 L54 10 L64 3",
  wave: "M0 14 L9 18 L18 10 L27 16 L36 9 L45 13 L54 6 L64 9",
  down: "M0 6 L10 9 L18 7 L27 14 L36 11 L45 17 L54 15 L64 20",
};

const markets = [
  { pair: "BTC", quote: "USDT", line: spark.up, alert: true },
  { pair: "ETH", quote: "USDT", line: spark.wave },
  { pair: "SOL", quote: "USDT", line: spark.down },
];

const orders = ["Market", "Limit", "Stop", "OCO"];
const bars = [38, 62, 30, 74, 52, 88, 46, 66];

function Card({ index, icon: Icon, title, description, className = "", children }) {
  return (
    <li className={`nx-sim-item ${className}`}>
      <PixelSurface className="nx-sim-card" intensity="soft">
      <div className="nx-sim-card-head">
        <span className="nx-sim-icon"><Icon size={20} aria-hidden="true" /></span>
        <span className="nx-sim-index" aria-hidden="true">0{index}</span>
      </div>
      <div className="nx-sim-visual" aria-hidden="true">{children}</div>
      <div className="nx-sim-copy">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      </PixelSurface>
    </li>
  );
}

export default function SimulatorSection() {
  return (
    <section className="nx-sim" id="platform" aria-labelledby="platform-title">
      <div className="nx-container nx-section">
        <Reveal className="nx-sim-header">
          <div>
            <span className="nx-eyebrow">01 / The simulator</span>
            <h2 id="platform-title">A space to test <span>your strategy.</span></h2>
          </div>
          <p className="nx-sim-lede">Try the tools you’d use in a crypto market while you build your own approach.</p>
        </Reveal>

        <Reveal as="ul" className="nx-sim-grid" role="list" distance={60}>
          <Card
            index={1}
            icon={Radar}
            className="nx-sim-item-feature"
            title="Follow the market"
            description="Track crypto prices, create a watchlist, and set alerts for price levels you want to follow."
          >
            <div className="nx-sim-watchlist">
              {markets.map(({ pair, quote, line, alert }) => (
                <div key={pair} className="nx-sim-row">
                  <span className="nx-sim-coin">{pair[0]}</span>
                  <span className="nx-sim-pair"><strong>{pair}</strong>/{quote}</span>
                  <svg viewBox="0 0 64 24" className="nx-sim-spark"><path d={line} /></svg>
                  {alert ? <span className="nx-sim-alert"><BellRing size={12} /> Alert</span> : <span className="nx-sim-alert is-muted">Watch</span>}
                </div>
              ))}
            </div>
          </Card>

          <Card
            index={2}
            icon={ArrowLeftRight}
            title="Try different order types"
            description="See how market, limit, stop, and OCO orders behave in a simulation."
          >
            <div className="nx-sim-orders">
              {orders.map((order, i) => <span key={order} className={i === 1 ? "is-active" : ""}>{order}</span>)}
            </div>
          </Card>

          <Card
            index={3}
            icon={Layers3}
            title="Review your decisions"
            description="Use your trade history and holdings to see how each practice trade affected your strategy."
          >
            <div className="nx-sim-bars">
              {bars.map((height, i) => <i key={i} style={{ "--h": `${height}%`, "--d": `${i * 70}ms` }} className={i % 3 === 2 ? "is-blue" : ""} />)}
            </div>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
