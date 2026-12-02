import { Link } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { DISCLAIMER } from "@/Components/layout/siteInfo";
import PublicBrand from "./PublicBrand";

/* Landing footer: glowing divider, brand column, grouped links, a back-to-top button
   and a large wordmark fading into the particle backdrop. */

export default function LandingFooter({ authenticated, start }) {
  const columns = [
    {
      title: "Product",
      links: [
        { label: "The simulator", href: "#platform" },
        { label: "How it works", href: "#how-it-works" },
        { label: "FAQ", href: "#faq" },
      ],
    },
    {
      title: "Learn",
      links: [
        { label: "Learning hub", to: "/public-learning" },
        { label: "Reading a price chart", to: "/public-learning/reading-price-charts" },
        { label: "Market vs limit orders", to: "/public-learning/market-vs-limit-orders" },
      ],
    },
    {
      title: "Account",
      links: authenticated
        ? [{ label: "Open your workspace", to: start }]
        : [
            { label: "Sign in", to: "/auth" },
            { label: "Create an account", to: "/auth?mode=register" },
          ],
    },
  ];

  return (
    <footer className="nx-footer">
      <div className="nx-footer-line" aria-hidden="true" />
      <div className="nx-container">
        <div className="nx-footer-main">
          <div className="nx-footer-brand">
            <PublicBrand />
            <p>A crypto paper-trading simulator. Practice with virtual funds and real market prices.</p>
            <span className="nx-footer-status"><i aria-hidden="true" /> Practice mode · virtual funds</span>
          </div>
          <nav className="nx-footer-nav" aria-label="Footer navigation">
            {columns.map(({ title, links }) => (
              <div key={title} className="nx-footer-col">
                <h3>{title}</h3>
                <ul role="list">
                  {links.map(({ label, to, href }) => (
                    <li key={label}>{to ? <Link to={to}>{label}</Link> : <a href={href}>{label}</a>}</li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          {/* Phones get one simple row of links instead of the columns */}
          <nav className="nx-footer-simple" aria-label="Footer links">
            <Link to="/public-learning">Learn</Link>
            <a href="#faq">FAQ</a>
            <Link to={authenticated ? start : "/auth"}>{authenticated ? "Open app" : "Sign in"}</Link>
          </nav>
        </div>

        <div className="nx-footer-bottom">
          <span>© {new Date().getFullYear()} NexChain</span>
          <p>{DISCLAIMER}</p>
          <a href="#landing-top" className="nx-footer-top-link">Back to top <ArrowUp size={14} aria-hidden="true" /></a>
        </div>
      </div>
      <div className="nx-footer-wordmark" aria-hidden="true">NexChain</div>
    </footer>
  );
}
