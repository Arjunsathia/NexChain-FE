import { Link } from "react-router-dom";
import { ArrowLeftRight, ArrowUpRight, ChartNoAxesCombined, PieChart } from "lucide-react";
import { MagnetButton, Reveal } from "./LandingMotion";
import PixelSurface from "./PixelSurface";

/* 03 / Learning hub: guide cards with an illustrated cover for each topic
   (decorative drawings, no live data). */

/* Candles: [x, open, close, high, low] in a 0-100 tall box; rising = close above open */
const candles = [[10, 70, 58, 76, 52], [24, 58, 64, 70, 54], [38, 62, 46, 66, 40], [52, 48, 36, 52, 30], [66, 38, 44, 50, 34], [80, 42, 26, 46, 20], [94, 28, 18, 32, 12]];

const CandleCover = () => (
  <svg viewBox="0 0 104 90" className="nx-learn-art">
    <path className="nx-learn-lines" d="M0 22H104M0 45H104M0 68H104" />
    {candles.map(([x, open, close, high, low]) => {
      const up = close < open;
      return (
        <g key={x} className={up ? "is-up" : "is-down"}>
          <path d={`M${x} ${high}V${low}`} className="nx-learn-wick" />
          <rect x={x - 4} y={Math.min(open, close)} width="8" height={Math.max(3, Math.abs(open - close))} rx="1.5" />
        </g>
      );
    })}
  </svg>
);

const OrderCover = () => (
  <svg viewBox="0 0 104 90" className="nx-learn-art">
    <text x="4" y="24" className="nx-learn-label">MARKET</text>
    <rect x="4" y="30" width="96" height="10" rx="5" className="nx-learn-track" />
    <rect x="4" y="30" width="96" height="10" rx="5" className="nx-learn-fill" />
    <text x="4" y="62" className="nx-learn-label">LIMIT</text>
    <rect x="4" y="68" width="96" height="10" rx="5" className="nx-learn-track" />
    <rect x="4" y="68" width="58" height="10" rx="5" className="nx-learn-fill is-blue" />
    <path d="M74 62V84" className="nx-learn-marker" />
    <circle cx="74" cy="62" r="3" className="nx-learn-dot" />
  </svg>
);

const SizeCover = () => (
  /* Donut: circumference of r=30 is ~188.5 */
  <svg viewBox="0 0 104 90" className="nx-learn-art">
    <g transform="rotate(-90 52 45)">
      <circle cx="52" cy="45" r="30" className="nx-learn-ring" />
      <circle cx="52" cy="45" r="30" className="nx-learn-slice" strokeDasharray="84 188.5" />
      <circle cx="52" cy="45" r="30" className="nx-learn-slice is-blue" strokeDasharray="56 188.5" strokeDashoffset="-88" />
      <circle cx="52" cy="45" r="30" className="nx-learn-slice is-soft" strokeDasharray="36 188.5" strokeDashoffset="-148" />
    </g>
  </svg>
);

const guides = [
  { slug: "reading-price-charts", title: "Reading a price chart", topic: "Market basics", icon: ChartNoAxesCombined, cover: CandleCover },
  { slug: "market-vs-limit-orders", title: "Market orders vs limit orders", topic: "Order types", icon: ArrowLeftRight, cover: OrderCover },
  { slug: "position-sizing", title: "Position sizing and diversification", topic: "Risk management", icon: PieChart, cover: SizeCover },
];

export default function LearningSection() {
  return (
    <section className="nx-learn" id="learn" aria-labelledby="learn-title">
      <div className="nx-container nx-section">
        <Reveal className="nx-learn-header">
          <div>
            <span className="nx-eyebrow">03 / Learning hub</span>
            <h2 id="learn-title">Get to know <span>the basics.</span></h2>
          </div>
          <div className="nx-learn-aside">
            <p className="nx-learn-lede">Short, practical guides to the ideas behind every trade.</p>
            <MagnetButton as={Link} variant="ghost" magnetClassName="nx-learn-all" to="/public-learning">
              Browse all guides <ArrowUpRight size={17} aria-hidden="true" />
            </MagnetButton>
          </div>
        </Reveal>

        <Reveal as="ul" className="nx-learn-grid" role="list" distance={60} stagger={0.1}>
          {guides.map(({ slug, title, topic, icon: Icon, cover: Cover }) => (
            <li key={slug}>
              <Link to={`/public-learning/${slug}`} className="nx-learn-link">
                <PixelSurface className="nx-learn-card">
                <div className="nx-learn-cover" aria-hidden="true">
                  <Cover />
                  <span className="nx-learn-cover-icon"><Icon size={18} /></span>
                </div>
                <div className="nx-learn-body">
                  <span className="nx-learn-topic">{topic}</span>
                  <h3>{title}</h3>
                </div>
                <span className="nx-learn-read">Read guide <ArrowUpRight size={16} aria-hidden="true" /></span>
                </PixelSurface>
              </Link>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
