import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useVisitedRoutes } from "@/hooks/useVisitedRoutes";
import "@/Components/Landing/public.css";
import "@/Components/Landing/public-orbit.css";
import "@/Components/Landing/auth.css";
import ParticleBackdrop from "@/Components/Landing/ParticleBackdrop";
import useSmoothScroll, { scrollToTop } from "@/hooks/useSmoothScroll";

/** Document scrolling (smoothed by Lenis on wheel/trackpad) over a fixed particle backdrop. */
export default function AnimatedLayout() {
  const { pathname } = useLocation();
  const { markVisited } = useVisitedRoutes();
  useSmoothScroll();
  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    document.documentElement.classList.add("public-pages");
    return () => {
      document.documentElement.classList.remove("public-pages");
      window.history.scrollRestoration = previous;
    };
  }, []);
  useEffect(() => {
    markVisited(pathname);
    scrollToTop();
  }, [pathname, markVisited]);
  return <div className="public-shell"><ParticleBackdrop /><div className="public-shell-content"><Outlet /></div></div>;
}
