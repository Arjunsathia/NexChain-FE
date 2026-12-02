import { BINANCE_WS_URL } from "@/api/axiosConfig";

// Binance stream hosts, tried in order. Some networks and countries block
// stream.binance.com, and a blocked host often just hangs instead of failing,
// so each attempt gets a connect deadline and the next attempt moves on to the
// next host. data-stream.binance.vision is Binance's public market-data mirror
// with the same streams; stream.binance.us is the last resort.
const FALLBACK_HOSTS = [
  "wss://data-stream.binance.vision",
  "wss://stream.binance.com:9443",
  "wss://stream.binance.us:9443",
];

export const BINANCE_WS_HOSTS = [
  ...new Set([BINANCE_WS_URL, ...FALLBACK_HOSTS].filter(Boolean).map((host) => host.replace(/\/+$/, ""))),
];

export const CONNECT_TIMEOUT_MS = 6000;

// The last host that opened. Shared by every socket, so once one finds a
// working host the others start there instead of waiting out a dead one.
let preferred = 0;

/** The host for a given attempt, counting from the last host that worked */
export const hostFor = (attempt) => BINANCE_WS_HOSTS[(preferred + attempt) % BINANCE_WS_HOSTS.length];

/**
 * Delay before the next attempt: quick while there are untried hosts in this
 * round, then exponential backoff once every host has failed.
 */
export const retryDelay = (attempt) => {
  const round = Math.floor(attempt / BINANCE_WS_HOSTS.length);
  return round === 0 ? 250 : Math.min(15000, 1000 * 2 ** round);
};

/** True once every host has been tried at least once without success */
export const triedEveryHost = (attempt) => attempt >= BINANCE_WS_HOSTS.length;

/**
 * Opens a Binance WebSocket (`path` like "/ws/btcusdt@trade") on the host for
 * this attempt. A socket that hasn't opened by the deadline is closed, so its
 * onclose fires and the caller retries on the next host.
 */
export function openBinanceSocket(path, attempt = 0) {
  const host = hostFor(attempt);
  const ws = new WebSocket(`${host}${path}`);
  const deadline = setTimeout(() => {
    if (ws.readyState === WebSocket.CONNECTING) ws.close();
  }, CONNECT_TIMEOUT_MS);

  ws.addEventListener("open", () => {
    clearTimeout(deadline);
    preferred = BINANCE_WS_HOSTS.indexOf(host);
  });
  ws.addEventListener("close", () => clearTimeout(deadline));
  return ws;
}
