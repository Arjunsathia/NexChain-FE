/**
 * Runs `callback` after the page has painted and the browser is idle (or after
 * `timeout` ms at the latest). Used to start WebGL effects without delaying the
 * first paint: compiling their shaders can block the main thread for a while.
 * @returns {() => void} cancel
 */
export function afterFirstPaint(callback, timeout = 1500) {
  let idle = 0;
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(callback, { timeout });
      else idle = window.setTimeout(callback, 200);
    });
  });
  return () => {
    cancelAnimationFrame(frame);
    if ("cancelIdleCallback" in window) window.cancelIdleCallback(idle);
    else window.clearTimeout(idle);
  };
}

/** Save-Data connections and very low-core devices get lighter effects. */
export function isLowPower() {
  if (typeof navigator === "undefined") return false;
  if (navigator.connection?.saveData) return true;
  return Boolean(navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
}
