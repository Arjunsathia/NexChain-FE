// jsdom has no canvas/WebGL and no matchMedia. Canvas effects (particles, ₿ logo,
// pixel cards, star border) check getContext() and bail out on null, which is the
// same path a real browser without WebGL takes.
HTMLCanvasElement.prototype.getContext = () => null;

if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => false,
  });
}
