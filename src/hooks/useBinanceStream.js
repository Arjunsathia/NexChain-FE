import { useEffect, useRef, useState } from "react";
import { openBinanceSocket, retryDelay, triedEveryHost } from "@/lib/binanceSocket";

/**
 * Subscribes to one raw Binance stream (e.g. "btcusdt@trade") with automatic
 * reconnects, falling back across Binance hosts when one is blocked. Pass a
 * null stream for coins without a Binance pair.
 * @returns {"connecting" | "live" | "reconnecting" | "unavailable"}
 *   "reconnecting" means every host has failed and it's backing off
 */
export default function useBinanceStream(stream, onMessage) {
  const [status, setStatus] = useState(stream ? "connecting" : "unavailable");
  const handlerRef = useRef(onMessage);
  handlerRef.current = onMessage;

  useEffect(() => {
    if (!stream) {
      setStatus("unavailable");
      return;
    }

    let ws = null;
    let retryTimer = null;
    let attempts = 0;
    let active = true;

    const connect = () => {
      setStatus(triedEveryHost(attempts) ? "reconnecting" : "connecting");
      ws = openBinanceSocket(`/ws/${stream}`, attempts);

      ws.onopen = () => {
        attempts = 0;
        setStatus("live");
      };
      ws.onmessage = (event) => {
        try {
          handlerRef.current(JSON.parse(event.data));
        } catch {
          // ignore malformed frames
        }
      };
      ws.onclose = () => {
        if (!active) return;
        attempts += 1;
        if (triedEveryHost(attempts)) setStatus("reconnecting");
        retryTimer = setTimeout(connect, retryDelay(attempts));
      };
      ws.onerror = () => ws.close();
    };

    connect();

    return () => {
      active = false;
      clearTimeout(retryTimer);
      if (ws) {
        ws.onclose = null;
        ws.close(); // also cancels a socket that is still connecting
      }
    };
  }, [stream]);

  return status;
}
