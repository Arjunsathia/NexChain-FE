import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Disclosure, DisclosureButton, DisclosurePanel } from "@headlessui/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useActiveSection, useScrolled } from "@/hooks/useReveal";
import { getLenis } from "@/hooks/useSmoothScroll";
import PublicBrand from "./PublicBrand";
import GlowButton from "./GlowButton";

const navigation = [
  ["Simulator", "platform"],
  ["How it works", "how-it-works"],
  ["Learn", "learn"],
];
const sectionIds = navigation.map(([, id]) => id);
const MENU_BREAKPOINT = 850;

/** Scrolls to a section after the menu has closed (smoothly through Lenis when running). */
function goToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(target, { force: true });
    else target.scrollIntoView({ behavior: "smooth", block: "start" });
  }));
}

/**
 * While the phone menu is open: the page behind can't scroll, Escape closes it and
 * returns focus to the menu button, and widening past the breakpoint closes it.
 */
function MenuEffects({ open, close, buttonRef }) {
  useEffect(() => {
    if (!open) return undefined;
    const lenis = getLenis();
    lenis?.stop();
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const onKey = (event) => {
      if (event.key !== "Escape") return;
      close();
      buttonRef.current?.focus();
    };
    const onResize = () => {
      if (window.innerWidth > MENU_BREAKPOINT) close();
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      root.style.overflow = previousOverflow;
      lenis?.start();
    };
  }, [open, close, buttonRef]);
  return null;
}

export default function LandingHeader({ authenticated, start }) {
  const scrolled = useScrolled();
  const active = useActiveSection(sectionIds);
  const buttonRef = useRef(null);
  const linkProps = (id) => ({ href: `#${id}`, "aria-current": active === id ? "true" : undefined });

  return (
    <Disclosure as="header" className={`nx-header${scrolled ? " is-scrolled" : ""}`}>
      {({ open, close }) => (
        <>
          <MenuEffects open={open} close={close} buttonRef={buttonRef} />
          <div className="nx-container nx-nav">
            <PublicBrand />
            <nav className="nx-desktop-nav" aria-label="Main navigation">
              {navigation.map(([label, id]) => <a key={id} {...linkProps(id)}>{label}</a>)}
            </nav>
            <div className="nx-nav-actions">
              {!authenticated && <Link className="nx-sign-in" to="/auth">Sign in</Link>}
              {/* The one landing button without the magnet: it sits in the sticky bar */}
              <GlowButton as={Link} size="sm" star className="nx-nav-cta" to={start}>
                {authenticated ? "Open app" : "Get started"} <ArrowUpRight size={15} aria-hidden="true" />
              </GlowButton>
              <DisclosureButton ref={buttonRef} className="nx-menu" aria-label={open ? "Close navigation" : "Open navigation"}>
                {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
              </DisclosureButton>
            </div>
          </div>
          {/* Dims the page behind the open menu; tapping it closes the menu */}
          {open && <div className="nx-menu-scrim" aria-hidden="true" onClick={() => close()} />}
          {/* Phone/tablet menu: floating glass panel under the bar */}
          <DisclosurePanel as="nav" className="nx-mobile-nav" aria-label="Mobile navigation">
            <div className="nx-mobile-panel">
              <ul className="nx-mobile-links" role="list">
                {navigation.map(([label, id], index) => (
                  <li key={id}>
                    <a
                      {...linkProps(id)}
                      onClick={(event) => {
                        event.preventDefault();
                        close();
                        goToSection(id);
                      }}
                    >
                      <span className="nx-mobile-num" aria-hidden="true">0{index + 1}</span>
                      {label}
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
              <div className="nx-mobile-actions">
                {authenticated ? (
                  <GlowButton as={Link} block to={start} onClick={() => close()}>Open app <ArrowUpRight size={15} aria-hidden="true" /></GlowButton>
                ) : (
                  <>
                    <GlowButton as={Link} variant="ghost" block to="/auth" onClick={() => close()}>Sign in</GlowButton>
                    <GlowButton as={Link} block to={start} onClick={() => close()}>Get started <ArrowUpRight size={15} aria-hidden="true" /></GlowButton>
                  </>
                )}
              </div>
            </div>
          </DisclosurePanel>
        </>
      )}
    </Disclosure>
  );
}
