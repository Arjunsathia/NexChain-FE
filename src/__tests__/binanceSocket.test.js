import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Minimal WebSocket stand-in: records the URL and lets the test open it
class FakeSocket extends EventTarget {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSED = 3;
  static created = [];
  constructor(url) {
    super();
    this.url = url;
    this.readyState = FakeSocket.CONNECTING;
    FakeSocket.created.push(this);
  }
  open() {
    this.readyState = FakeSocket.OPEN;
    this.dispatchEvent(new Event("open"));
  }
  close() {
    this.readyState = FakeSocket.CLOSED;
    this.dispatchEvent(new Event("close"));
  }
}

let mod;
beforeEach(async () => {
  vi.useFakeTimers();
  vi.stubGlobal("WebSocket", FakeSocket);
  FakeSocket.created = [];
  vi.resetModules();
  mod = await import("@/lib/binanceSocket");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Binance socket host fallback", () => {
  it("tries a different host on each attempt", () => {
    const hosts = [0, 1, 2].map((attempt) => mod.hostFor(attempt));
    expect(new Set(hosts).size).toBe(Math.min(3, mod.BINANCE_WS_HOSTS.length));
    expect(mod.BINANCE_WS_HOSTS).toContain("wss://data-stream.binance.vision");
  });

  it("closes a socket that never opens, so the caller can move on", () => {
    const ws = mod.openBinanceSocket("/ws/btcusdt@trade", 0);
    const onClose = vi.fn();
    ws.addEventListener("close", onClose);

    vi.advanceTimersByTime(mod.CONNECT_TIMEOUT_MS);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("starts later sockets on the host that worked", () => {
    const working = mod.hostFor(1);
    mod.openBinanceSocket("/ws/btcusdt@trade", 1).open();

    const next = mod.openBinanceSocket("/ws/ethusdt@trade", 0);
    expect(next.url).toBe(`${working}/ws/ethusdt@trade`);
  });

  it("retries quickly within the first round, then backs off", () => {
    expect(mod.retryDelay(1)).toBe(250);
    expect(mod.triedEveryHost(mod.BINANCE_WS_HOSTS.length)).toBe(true);
    expect(mod.retryDelay(mod.BINANCE_WS_HOSTS.length)).toBeGreaterThan(1000);
  });
});
