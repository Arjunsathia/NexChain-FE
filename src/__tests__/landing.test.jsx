import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, cleanup, act, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import HeroMark from "@/Components/Landing/HeroMark";
import FaqSection from "@/Components/Landing/FaqSection";
import LandingHeader from "@/Components/Landing/LandingHeader";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  document.documentElement.style.overflow = "";
});

describe("Hero ₿ mark", () => {
  it("shows the static mark and never mounts the WebGL logo when WebGL is unavailable", () => {
    const { container } = render(<HeroMark />);
    act(() => vi.runAllTimers());
    expect(container.querySelector(".nx-hero-mark-static")).toBeTruthy();
    expect(container.querySelector(".electric-logo")).toBeNull();
  });
});

describe("FAQ", () => {
  const items = (container) => [...container.querySelectorAll("details.nx-faq-item")];

  it("always keeps exactly one answer open", () => {
    const { container } = render(<MemoryRouter><FaqSection /></MemoryRouter>);
    expect(items(container).map((d) => d.open)).toEqual([true, false, false, false]);

    // Activating the open question does not close it, and it is marked as such
    const first = screen.getByText("What is paper trading?").closest("summary");
    expect(first.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(first);
    expect(items(container)[0].open).toBe(true);

    // Opening another question closes the previous one
    fireEvent.click(screen.getByText("Where do prices come from?").closest("summary"));
    expect(items(container).map((d) => d.open)).toEqual([false, false, true, false]);
    expect(first.getAttribute("aria-disabled")).toBeNull();
  });
});

describe("Mobile menu", () => {
  const renderHeader = () => render(<MemoryRouter><LandingHeader authenticated={false} start="/auth?mode=register" /></MemoryRouter>);
  const openMenu = () => fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
  const panel = () => document.querySelector(".nx-mobile-nav");

  it("locks page scroll while open and closes on Escape, returning focus to the button", () => {
    renderHeader();
    openMenu();
    expect(panel()).toBeTruthy();
    expect(document.documentElement.style.overflow).toBe("hidden");

    fireEvent.keyDown(document, { key: "Escape" });
    expect(panel()).toBeNull();
    expect(document.documentElement.style.overflow).toBe("");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Open navigation" }));
  });

  it("closes when the dimmed backdrop is tapped", () => {
    renderHeader();
    openMenu();
    fireEvent.click(document.querySelector(".nx-menu-scrim"));
    expect(panel()).toBeNull();
  });

  it("closes after choosing a section", () => {
    renderHeader();
    openMenu();
    fireEvent.click(within(panel()).getByRole("link", { name: /How it works/ }));
    expect(panel()).toBeNull();
  });
});
