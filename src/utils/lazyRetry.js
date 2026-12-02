import { lazy } from "react";

const RELOAD_KEY = "nexchain:chunk-reload-at";
const RELOAD_COOLDOWN_MS = 10_000;

/** Returns true when an error comes from a failed dynamic module / chunk fetch. */
export const isChunkLoadError = (err) => {
  const msg = String(err?.message || err || "");
  return (
    msg.includes("Failed to fetch dynamically imported module") ||
    msg.includes("Importing a module script failed") ||
    msg.includes("Loading chunk") ||
    err?.name === "ChunkLoadError"
  );
};

/**
 * Retries a dynamic import once after 1.5s; if a chunk fetch still fails (e.g.
 * stale Vite hashes after a dev-server restart or deploy), reloads once.
 */
export const lazyRetry = (importFn) =>
  lazy(async () => {
    try {
      return await importFn();
    } catch {
      await new Promise((r) => setTimeout(r, 1500));
      try {
        return await importFn();
      } catch (secondErr) {
        if (isChunkLoadError(secondErr) && typeof window !== "undefined") {
          try {
            const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
            if (Date.now() - last > RELOAD_COOLDOWN_MS) {
              sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
              window.location.reload();
              return new Promise(() => {});
            }
          } catch {
            // sessionStorage unavailable
          }
        }
        throw secondErr;
      }
    }
  });
